import type { UploadRecord, UploadStatus } from '@/types';
import { logger } from '@/utils/logger';

const UPLOADS_KEY = 'tax_app_uploads';

/**
 * Mock upload service using localStorage
 * Simulates S3 presigned URLs and file upload
 */
class MockUploadService {
  private getUploads(): UploadRecord[] {
    const uploadsJson = localStorage.getItem(UPLOADS_KEY);
    return uploadsJson ? JSON.parse(uploadsJson) : [];
  }

  private saveUploads(uploads: UploadRecord[]): void {
    localStorage.setItem(UPLOADS_KEY, JSON.stringify(uploads));
  }

  private generateUploadKey(): string {
    return `upload-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Simulate getting presigned URL
   */
  async requestUploadUrl(fileName: string, fileType: string, fileSize: number): Promise<{
    uploadUrl: string;
    uploadKey: string;
  }> {
    await this.delay(300);

    const uploadKey = this.generateUploadKey();
    const uploadUrl = `mock://s3.amazonaws.com/tax-uploads/${uploadKey}`;

    logger.info('Presigned URL generated (mock)', { uploadKey, fileName });

    return { uploadUrl, uploadKey };
  }

  /**
   * Simulate file upload to S3 with progress
   */
  async uploadFile(
    file: File,
    uploadKey: string,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    const chunkSize = 100 / 20; // Simulate 20 chunks
    let progress = 0;

    // Simulate upload progress
    for (let i = 0; i <= 20; i++) {
      await this.delay(100);
      progress = Math.min(100, i * chunkSize);
      onProgress?.(Math.round(progress));
    }

    // Store file data in localStorage (base64 for images/pdfs)
    const reader = new FileReader();
    const fileData = await new Promise<string>((resolve) => {
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });

    // Create upload record
    const currentUser = JSON.parse(localStorage.getItem('tax_app_current_user') || '{}');
    const upload: UploadRecord = {
      uploadKey,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      status: 'processing',
      uploadedBy: currentUser.userId || 'unknown',
      uploadedAt: new Date().toISOString(),
      metadata: {
        fileData, // In real app, this wouldn't be stored in metadata
      },
    };

    const uploads = this.getUploads();
    uploads.push(upload);
    this.saveUploads(uploads);

    logger.info('File uploaded (mock)', { uploadKey, fileName: file.name });
  }

  /**
   * Get upload status
   */
  async getUploadStatus(uploadKey: string): Promise<{
    status: UploadStatus;
    error?: string;
  }> {
    await this.delay(200);

    const uploads = this.getUploads();
    const upload = uploads.find(u => u.uploadKey === uploadKey);

    if (!upload) {
      return { status: 'failed', error: 'Upload not found' };
    }

    return {
      status: upload.status,
      error: upload.error,
    };
  }

  /**
   * Simulate processing completion
   */
  async simulateProcessing(uploadKey: string): Promise<void> {
    // Simulate processing time
    await this.delay(3000);

    const uploads = this.getUploads();
    const upload = uploads.find(u => u.uploadKey === uploadKey);

    if (upload) {
      // 90% success rate
      const success = Math.random() > 0.1;

      upload.status = success ? 'completed' : 'failed';
      upload.completedAt = new Date().toISOString();
      if (!success) {
        upload.error = 'Simulated processing error';
      }

      this.saveUploads(uploads);

      logger.info('Processing completed (mock)', {
        uploadKey,
        status: upload.status,
      });
    }
  }

  /**
   * Get all uploads for current user
   */
  async getUserUploads(): Promise<UploadRecord[]> {
    await this.delay(400);

    const currentUser = JSON.parse(localStorage.getItem('tax_app_current_user') || '{}');
    const uploads = this.getUploads();

    // Admins see all uploads, others see only their own
    if (currentUser.role === 'admin') {
      return uploads;
    }

    return uploads.filter(u => u.uploadedBy === currentUser.userId);
  }

  /**
   * Admin: Requeue failed upload
   */
  async requeueUpload(uploadKey: string): Promise<void> {
    await this.delay(300);

    const uploads = this.getUploads();
    const upload = uploads.find(u => u.uploadKey === uploadKey);

    if (upload) {
      upload.status = 'queued';
      upload.error = undefined;
      this.saveUploads(uploads);

      logger.info('Upload requeued (mock)', { uploadKey });

      // Simulate processing again
      this.simulateProcessing(uploadKey);
    }
  }

  /**
   * Admin: Delete upload
   */
  async deleteUpload(uploadKey: string): Promise<void> {
    await this.delay(300);

    const uploads = this.getUploads();
    const filtered = uploads.filter(u => u.uploadKey !== uploadKey);
    this.saveUploads(filtered);

    logger.info('Upload deleted (mock)', { uploadKey });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const mockUpload = new MockUploadService();
