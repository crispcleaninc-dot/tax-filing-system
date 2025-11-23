import type { UploadStatus } from '@/types';

interface UploadProgressProps {
  fileName: string;
  progress: number;
  status: UploadStatus;
  error?: string;
}

const statusColors: Record<UploadStatus, string> = {
  queued: 'text-gray-600',
  processing: 'text-blue-600',
  completed: 'text-green-600',
  failed: 'text-red-600',
};

const statusText: Record<UploadStatus, string> = {
  queued: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
};

export function UploadProgress({ fileName, progress, status, error }: UploadProgressProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-900 truncate flex-1" title={fileName}>
          {fileName}
        </span>
        <span className="text-sm text-gray-600 ml-4">{progress}%</span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${
            status === 'failed' ? 'bg-red-600' : status === 'completed' ? 'bg-green-600' : 'bg-blue-600'
          }`}
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Upload progress: ${progress}%`}
        />
      </div>

      <div className="flex items-center justify-between">
        <p className={`text-xs font-medium ${statusColors[status]}`}>
          {statusText[status]}
        </p>
        {error && (
          <p className="text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>

      {status === 'completed' && (
        <div className="mt-2 flex items-center text-green-600">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span className="text-xs font-medium">Upload successful!</span>
        </div>
      )}
    </div>
  );
}
