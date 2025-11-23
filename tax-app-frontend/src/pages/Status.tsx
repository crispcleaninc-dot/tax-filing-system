import { useEffect, useState } from 'react';
import { useUploadStore } from '@/stores/uploadStore';
import { Loading } from '@/components/Loading';
import type { UploadStatus as UploadStatusType } from '@/types';

type StatusFilter = 'all' | UploadStatusType;

export function StatusPage() {
  const { uploads, isLoading, fetchUploads } = useUploadStore();
  const [filter, setFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    fetchUploads();
  }, [fetchUploads]);

  const filteredUploads =
    filter === 'all' ? uploads : uploads.filter((u) => u.status === filter);

  const statusCounts = {
    all: uploads.length,
    completed: uploads.filter((u) => u.status === 'completed').length,
    processing: uploads.filter((u) => u.status === 'processing').length,
    queued: uploads.filter((u) => u.status === 'queued').length,
    failed: uploads.filter((u) => u.status === 'failed').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Status</h1>
        <p className="text-gray-600">Track the processing status of your uploaded files</p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            {[
              { id: 'all' as StatusFilter, label: 'All', count: statusCounts.all },
              {
                id: 'completed' as StatusFilter,
                label: 'Completed',
                count: statusCounts.completed,
              },
              {
                id: 'processing' as StatusFilter,
                label: 'Processing',
                count: statusCounts.processing,
              },
              { id: 'queued' as StatusFilter, label: 'Queued', count: statusCounts.queued },
              { id: 'failed' as StatusFilter, label: 'Failed', count: statusCounts.failed },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`${
                  filter === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span
                    className={`ml-2 py-0.5 px-2.5 rounded-full text-xs ${
                      filter === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Uploads List */}
      <div className="bg-white rounded-lg shadow">
        {isLoading ? (
          <Loading text="Loading uploads..." />
        ) : filteredUploads.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 mx-auto text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No uploads found</h3>
            <p className="text-gray-600">
              {filter === 'all'
                ? 'Upload your first file to get started'
                : `No uploads with status: ${filter}`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredUploads.map((upload) => (
              <div key={upload.uploadKey} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start flex-1">
                    <div className="flex-shrink-0">
                      {upload.fileType.includes('pdf') ? (
                        <svg
                          className="w-12 h-12 text-red-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-12 h-12 text-blue-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      )}
                    </div>

                    <div className="ml-4 flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{upload.fileName}</h3>
                      <div className="mt-1 flex items-center space-x-4 text-sm text-gray-600">
                        <span>{(upload.fileSize / 1024).toFixed(2)} KB</span>
                        <span>•</span>
                        <span>{new Date(upload.uploadedAt).toLocaleString()}</span>
                      </div>

                      {upload.completedAt && (
                        <p className="mt-1 text-sm text-gray-600">
                          Completed: {new Date(upload.completedAt).toLocaleString()}
                        </p>
                      )}

                      {upload.error && (
                        <p className="mt-2 text-sm text-red-600" role="alert">
                          Error: {upload.error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="ml-4 flex-shrink-0">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                        upload.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : upload.status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : upload.status === 'processing'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {upload.status === 'completed' && (
                        <svg
                          className="w-4 h-4 mr-1"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                      {upload.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
