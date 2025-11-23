import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  PresignedUploadResponse,
  UploadRequest,
  UploadStatusResponse,
  User,
  APIError,
} from '@/types';
import { logger } from '@/utils/logger';
import { metrics } from '@/utils/metrics';
import { generateCorrelationId } from '@/utils/correlation';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://www.crisp-cleans.com/api/v1';
const REQUEST_TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

interface RequestConfig extends RequestInit {
  retry?: boolean;
  timeout?: number;
  skipAuth?: boolean;
}

class APIService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenRefreshPromise: Promise<void> | null = null;

  /**
   * Set authentication tokens
   */
  setTokens(accessToken: string, refreshToken?: string) {
    this.accessToken = accessToken;
    if (refreshToken) {
      this.refreshToken = refreshToken;
    }
    logger.info('Auth tokens updated');
  }

  /**
   * Clear authentication tokens
   */
  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    logger.info('Auth tokens cleared');
  }

  /**
   * Get current access token
   */
  getAccessToken(): string | null {
    return this.accessToken;
  }

  /**
   * Make HTTP request with retry, timeout, and correlation ID
   */
  private async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<T> {
    const {
      retry = true,
      timeout = REQUEST_TIMEOUT,
      skipAuth = false,
      ...fetchConfig
    } = config;

    const correlationId = generateCorrelationId();
    const url = `${API_BASE_URL}${endpoint}`;

    logger.info('API request started', {
      correlationId,
      method: fetchConfig.method || 'GET',
      endpoint,
    });

    metrics.increment('api.request', {
      endpoint,
      method: fetchConfig.method || 'GET',
    });

    const startTime = performance.now();

    try {
      const result = await this.requestWithRetry<T>(
        url,
        fetchConfig,
        correlationId,
        skipAuth,
        timeout,
        retry ? MAX_RETRIES : 1
      );

      const duration = performance.now() - startTime;
      metrics.timing('api.request.success', duration, { endpoint });

      logger.info('API request succeeded', {
        correlationId,
        endpoint,
        duration: `${duration.toFixed(2)}ms`,
      });

      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      metrics.timing('api.request.error', duration, { endpoint });

      logger.error('API request failed', error, {
        correlationId,
        endpoint,
        duration: `${duration.toFixed(2)}ms`,
      });

      throw error;
    }
  }

  /**
   * Request with retry logic
   */
  private async requestWithRetry<T>(
    url: string,
    config: RequestInit,
    correlationId: string,
    skipAuth: boolean,
    timeout: number,
    retriesLeft: number
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const headers = new Headers(config.headers);
      headers.set('X-Correlation-ID', correlationId);
      headers.set('Content-Type', 'application/json');

      // Add auth token if available and not skipped
      if (!skipAuth && this.accessToken) {
        headers.set('Authorization', `Bearer ${this.accessToken}`);
      }

      const response = await fetch(url, {
        ...config,
        headers,
        signal: controller.signal,
        credentials: 'include', // Include cookies for httpOnly tokens
      });

      clearTimeout(timeoutId);

      // Handle 401 Unauthorized - attempt token refresh
      if (response.status === 401 && !skipAuth && this.refreshToken) {
        logger.info('Access token expired, attempting refresh', { correlationId });
        await this.refreshAccessToken();
        // Retry the original request with new token
        return this.requestWithRetry<T>(url, config, correlationId, skipAuth, timeout, retriesLeft);
      }

      // Handle other errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: response.statusText,
        })) as APIError;

        const error = new Error(errorData.message || 'Request failed');
        (error as any).status = response.status;
        (error as any).details = errorData.details;

        // Don't retry client errors (4xx except 401 which we handle above)
        if (response.status >= 400 && response.status < 500) {
          throw error;
        }

        // Retry server errors (5xx)
        if (retriesLeft > 1) {
          logger.warn('Request failed, retrying', {
            correlationId,
            retriesLeft: retriesLeft - 1,
            status: response.status,
          });

          await this.delay(RETRY_DELAY * (MAX_RETRIES - retriesLeft + 1));
          return this.requestWithRetry<T>(url, config, correlationId, skipAuth, timeout, retriesLeft - 1);
        }

        throw error;
      }

      // Parse response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }

      return {} as T;
    } catch (error) {
      clearTimeout(timeoutId);

      // Handle timeout
      if (error instanceof Error && error.name === 'AbortError') {
        const timeoutError = new Error('Request timeout');
        (timeoutError as any).code = 'TIMEOUT';
        throw timeoutError;
      }

      // Retry network errors
      if (retriesLeft > 1 && this.isRetriableError(error)) {
        logger.warn('Network error, retrying', {
          correlationId,
          retriesLeft: retriesLeft - 1,
        });

        await this.delay(RETRY_DELAY * (MAX_RETRIES - retriesLeft + 1));
        return this.requestWithRetry<T>(url, config, correlationId, skipAuth, timeout, retriesLeft - 1);
      }

      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  private async refreshAccessToken(): Promise<void> {
    // Prevent multiple simultaneous refresh attempts
    if (this.tokenRefreshPromise) {
      return this.tokenRefreshPromise;
    }

    this.tokenRefreshPromise = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken: this.refreshToken }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Token refresh failed');
        }

        const data = await response.json() as { token: string; refreshToken?: string };
        this.setTokens(data.token, data.refreshToken);

        logger.info('Access token refreshed successfully');
      } catch (error) {
        logger.error('Token refresh failed', error);
        this.clearTokens();
        // Redirect to login or emit event for app to handle
        window.dispatchEvent(new CustomEvent('auth:expired'));
        throw error;
      } finally {
        this.tokenRefreshPromise = null;
      }
    })();

    return this.tokenRefreshPromise;
  }

  /**
   * Check if error is retriable
   */
  private isRetriableError(error: unknown): boolean {
    if (error instanceof Error) {
      // Network errors
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        return true;
      }
    }
    return false;
  }

  /**
   * Delay helper for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // ============================================================================
  // Auth API Methods
  // ============================================================================

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      skipAuth: true,
    });

    this.setTokens(response.token, response.refreshToken);
    metrics.increment('auth.login.success');

    return response;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
      skipAuth: true,
    });

    this.setTokens(response.token, response.refreshToken);
    metrics.increment('auth.register.success');

    return response;
  }

  async logout(): Promise<void> {
    try {
      await this.request<void>('/auth/logout', {
        method: 'POST',
      });
    } finally {
      this.clearTokens();
      metrics.increment('auth.logout');
    }
  }

  async getProfile(): Promise<User> {
    return this.request<User>('/auth/profile');
  }

  // ============================================================================
  // Upload API Methods
  // ============================================================================

  async requestUploadUrl(data: UploadRequest): Promise<PresignedUploadResponse> {
    logger.info('Requesting presigned upload URL', {
      fileName: data.fileName,
      fileSize: data.fileSize,
    });

    const response = await this.request<PresignedUploadResponse>('/ingest/upload', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    metrics.increment('upload.presigned_url.requested', {
      fileType: data.fileType,
    });

    return response;
  }

  async uploadToS3(
    presignedUrl: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const correlationId = generateCorrelationId();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          onProgress?.(progress);

          metrics.record('upload.progress', progress, {
            correlationId,
            fileName: file.name,
          });
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          logger.info('S3 upload succeeded', {
            correlationId,
            fileName: file.name,
            status: xhr.status,
          });

          metrics.increment('upload.s3.success', {
            fileType: file.type,
          });

          resolve();
        } else {
          const error = new Error(`Upload failed with status ${xhr.status}`);
          logger.error('S3 upload failed', error, {
            correlationId,
            fileName: file.name,
            status: xhr.status,
          });

          metrics.increment('upload.s3.error', {
            status: String(xhr.status),
          });

          reject(error);
        }
      });

      xhr.addEventListener('error', () => {
        const error = new Error('Network error during upload');
        logger.error('S3 upload network error', error, {
          correlationId,
          fileName: file.name,
        });

        metrics.increment('upload.s3.network_error');
        reject(error);
      });

      xhr.addEventListener('abort', () => {
        const error = new Error('Upload aborted');
        logger.warn('S3 upload aborted', {
          correlationId,
          fileName: file.name,
        });

        metrics.increment('upload.s3.aborted');
        reject(error);
      });

      xhr.open('PUT', presignedUrl);
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.setRequestHeader('X-Correlation-ID', correlationId);
      xhr.send(file);
    });
  }

  async getUploadStatus(uploadKey: string): Promise<UploadStatusResponse> {
    return this.request<UploadStatusResponse>(
      `/ingest/status?uploadKey=${encodeURIComponent(uploadKey)}`
    );
  }

  // ============================================================================
  // Admin API Methods
  // ============================================================================

  async listUsers(): Promise<User[]> {
    return this.request<User[]>('/user/list');
  }

  async listUploads(page = 1, pageSize = 20): Promise<any> {
    return this.request(`/admin/uploads?page=${page}&pageSize=${pageSize}`);
  }

  async deleteUpload(uploadKey: string): Promise<void> {
    return this.request<void>(`/admin/uploads/${uploadKey}`, {
      method: 'DELETE',
    });
  }

  async requeueUpload(uploadKey: string): Promise<void> {
    return this.request<void>(`/admin/uploads/${uploadKey}/requeue`, {
      method: 'POST',
    });
  }

  // ============================================================================
  // Health Check
  // ============================================================================

  async healthCheck(): Promise<any> {
    return this.request('/health', { skipAuth: true });
  }
}

export const api = new APIService();
