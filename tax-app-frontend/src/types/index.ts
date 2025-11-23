// User roles
export type UserRole = 'admin' | 'preparer' | 'taxpayer';

// User types
export interface User {
  userId: string;
  email: string;
  role: UserRole;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

// Upload types
export type UploadStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface UploadRecord {
  uploadKey: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  status: UploadStatus;
  uploadedBy: string;
  uploadedAt: string;
  completedAt?: string;
  error?: string;
  metadata?: Record<string, unknown>;
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  uploadKey: string;
  expiresIn: number;
}

export interface UploadStatusResponse {
  uploadKey: string;
  status: UploadStatus;
  progress?: number;
  error?: string;
  metadata?: Record<string, unknown>;
}

// API types
export interface APIError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Request/Response types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface UploadRequest {
  fileName: string;
  fileType: string;
  fileSize: number;
  metadata?: Record<string, unknown>;
}

// Observability types
export interface CorrelationContext {
  correlationId: string;
  userId?: string;
  requestPath?: string;
}

export interface LogEntry {
  timestamp: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  correlationId?: string;
  context?: Record<string, unknown>;
}

export interface Metric {
  name: string;
  value: number;
  timestamp: string;
  tags?: Record<string, string>;
}
