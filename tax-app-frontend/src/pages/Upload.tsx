import { useState } from 'react';
import { FileUploader } from '@/components/FileUploader';
import { UploadProgress } from '@/components/UploadProgress';
import { useUploadStore } from '@/stores/uploadStore';
import { useToast } from '@/hooks/useToast';
import { Toast, ToastContainer } from '@/components/Toast';

export function UploadPage() {
  const { startUpload, currentUploads } = useUploadStore();
  const toast = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (file: File) => {
    setIsUploading(true);

    try {
      await startUpload(file);
      toast.success(`Upload started: ${file.name}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const uploadsArray = Array.from(currentUploads.values());

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ToastContainer>
        {toast.toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => toast.hide(t.id)} />
        ))}
      </ToastContainer>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Documents</h1>
        <p className="text-gray-600">
          Upload tax documents, receipts, or other files for processing
        </p>
      </div>

      {/* File Uploader */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Select File</h2>
        <FileUploader onFileSelect={handleFileSelect} disabled={isUploading} />

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Accepted File Types</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• PDF documents (.pdf)</li>
            <li>• Images (.jpg, .jpeg, .png)</li>
          </ul>
          <p className="text-sm text-blue-800 mt-2">Maximum file size: 50 MB</p>
        </div>
      </div>

      {/* Current Uploads */}
      {uploadsArray.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Upload Progress</h2>
          <div className="space-y-4">
            {uploadsArray.map((upload) => (
              <UploadProgress
                key={upload.uploadKey}
                fileName={upload.fileName}
                progress={upload.progress}
                status={upload.status}
                error={upload.error}
              />
            ))}
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Need Help?</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            <strong>What happens after upload?</strong> Your files are securely uploaded to cloud
            storage and queued for processing. You can track the status in the Status page.
          </p>
          <p>
            <strong>How long does processing take?</strong> Most files are processed within a few
            seconds to minutes, depending on file size and complexity.
          </p>
          <p>
            <strong>Is my data secure?</strong> Yes, all uploads use secure encrypted connections
            and files are stored with industry-standard encryption.
          </p>
        </div>
      </div>
    </div>
  );
}
