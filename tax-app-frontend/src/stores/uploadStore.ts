import { create } from 'zustand';
import type { UploadRecord, UploadStatus } from '@/types';
import { mockUpload } from '@/services/mockUpload';
import { logger } from '@/utils/logger';
import { metrics } from '@/utils/metrics';

interface UploadProgress {
  uploadKey: string;
  fileName: string;
  progress: number;
  status: UploadStatus;
  error?: string;
}

interface UploadState {
  uploads: UploadRecord[];
  currentUploads: Map<string, UploadProgress>;
  isLoading: boolean;
  error: string | null;

  // Actions
  startUpload: (file: File, metadata?: Record<string, unknown>) => Promise<string>;
  updateProgress: (uploadKey: string, progress: number) => void;
  updateStatus: (uploadKey: string, status: UploadStatus, error?: string) => void;
  pollStatus: (uploadKey: string) => Promise<void>;
  fetchUploads: () => Promise<void>;
  removeCurrentUpload: (uploadKey: string) => void;
  requeueUpload: (uploadKey: string) => Promise<void>;
  deleteUpload: (uploadKey: string) => Promise<void>;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
const POLL_INTERVAL = 2000; // 2 seconds (shorter for demo)
const MAX_POLL_ATTEMPTS = 30; // 1 minute total

export const useUploadStore = create<UploadState>((set, get) => ({
  uploads: [],
  currentUploads: new Map(),
  isLoading: false,
  error: null,

  startUpload: async (file: File, metadata?: Record<string, unknown>) => {
    // Validate file
    if (file.size > MAX_FILE_SIZE) {
      const error = `File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds 50MB limit`;
      logger.warn('File size validation failed', { fileName: file.name, fileSize: file.size });
      metrics.increment('upload.validation.size_exceeded');
      throw new Error(error);
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      const error = `File type ${file.type} is not allowed. Allowed: PDF, JPG, PNG`;
      logger.warn('File type validation failed', { fileName: file.name, fileType: file.type });
      metrics.increment('upload.validation.type_invalid');
      throw new Error(error);
    }

    try {
      logger.info('Starting upload', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      });

      // Request presigned URL
      const { uploadUrl, uploadKey } = await mockUpload.requestUploadUrl(
        file.name,
        file.type,
        file.size
      );

      // Initialize progress tracking
      const currentUploads = new Map(get().currentUploads);
      currentUploads.set(uploadKey, {
        uploadKey,
        fileName: file.name,
        progress: 0,
        status: 'queued',
      });
      set({ currentUploads });

      // Upload file
      await mockUpload.uploadFile(file, uploadKey, (progress) => {
        get().updateProgress(uploadKey, progress);
      });

      // Update status to processing
      get().updateStatus(uploadKey, 'processing');

      // Start background processing simulation
      mockUpload.simulateProcessing(uploadKey);

      // Start polling for status
      get().pollStatus(uploadKey);

      metrics.increment('upload.started', { fileType: file.type });

      return uploadKey;
    } catch (error) {
      logger.error('Upload failed', error, { fileName: file.name });
      metrics.increment('upload.failed');
      throw error;
    }
  },

  updateProgress: (uploadKey: string, progress: number) => {
    const currentUploads = new Map(get().currentUploads);
    const upload = currentUploads.get(uploadKey);

    if (upload) {
      currentUploads.set(uploadKey, { ...upload, progress });
      set({ currentUploads });
    }
  },

  updateStatus: (uploadKey: string, status: UploadStatus, error?: string) => {
    const currentUploads = new Map(get().currentUploads);
    const upload = currentUploads.get(uploadKey);

    if (upload) {
      currentUploads.set(uploadKey, { ...upload, status, error });
      set({ currentUploads });

      logger.info('Upload status updated', {
        uploadKey,
        status,
        fileName: upload.fileName,
      });

      metrics.increment('upload.status_update', { status });
    }
  },

  pollStatus: async (uploadKey: string, attempts = 0) => {
    if (attempts >= MAX_POLL_ATTEMPTS) {
      logger.warn('Upload status polling timeout', { uploadKey, attempts });
      get().updateStatus(uploadKey, 'failed', 'Processing timeout');
      metrics.increment('upload.poll.timeout');
      return;
    }

    try {
      const { status, error } = await mockUpload.getUploadStatus(uploadKey);

      get().updateStatus(uploadKey, status, error);

      if (status === 'completed') {
        logger.info('Upload completed', { uploadKey });
        metrics.increment('upload.completed');

        // Remove from current uploads after a delay
        setTimeout(() => {
          get().removeCurrentUpload(uploadKey);
        }, 3000);

        // Refresh uploads list
        get().fetchUploads();
      } else if (status === 'failed') {
        logger.error('Upload processing failed', error, { uploadKey });
        metrics.increment('upload.processing.failed');

        // Keep in current uploads to show error
        setTimeout(() => {
          get().removeCurrentUpload(uploadKey);
        }, 5000);
      } else {
        // Continue polling
        setTimeout(() => {
          get().pollStatus(uploadKey, attempts + 1);
        }, POLL_INTERVAL);
      }
    } catch (error) {
      logger.error('Failed to poll upload status', error, { uploadKey });

      // Retry polling
      setTimeout(() => {
        get().pollStatus(uploadKey, attempts + 1);
      }, POLL_INTERVAL);
    }
  },

  fetchUploads: async () => {
    set({ isLoading: true, error: null });

    try {
      const uploads = await mockUpload.getUserUploads();
      set({ uploads, isLoading: false });
      logger.info('Uploads fetched', { count: uploads.length });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch uploads';
      set({ error: message, isLoading: false });
      logger.error('Failed to fetch uploads', error);
    }
  },

  removeCurrentUpload: (uploadKey: string) => {
    const currentUploads = new Map(get().currentUploads);
    currentUploads.delete(uploadKey);
    set({ currentUploads });
  },

  requeueUpload: async (uploadKey: string) => {
    try {
      await mockUpload.requeueUpload(uploadKey);
      await get().fetchUploads();
      logger.info('Upload requeued', { uploadKey });
    } catch (error) {
      logger.error('Failed to requeue upload', error, { uploadKey });
      throw error;
    }
  },

  deleteUpload: async (uploadKey: string) => {
    try {
      await mockUpload.deleteUpload(uploadKey);
      await get().fetchUploads();
      logger.info('Upload deleted', { uploadKey });
    } catch (error) {
      logger.error('Failed to delete upload', error, { uploadKey });
      throw error;
    }
  },
}));
