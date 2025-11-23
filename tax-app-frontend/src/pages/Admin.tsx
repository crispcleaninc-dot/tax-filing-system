import { useEffect, useState } from 'react';
import { mockAuth } from '@/services/mockAuth';
import { useUploadStore } from '@/stores/uploadStore';
import { useToast } from '@/hooks/useToast';
import { Toast, ToastContainer } from '@/components/Toast';
import { Loading } from '@/components/Loading';
import type { User } from '@/types';

export function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'users' | 'uploads'>('users');

  const { uploads, fetchUploads, requeueUpload, deleteUpload } = useUploadStore();
  const toast = useToast();

  useEffect(() => {
    loadUsers();
    fetchUploads();
  }, [fetchUploads]);

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const userList = await mockAuth.listUsers();
      setUsers(userList);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load users';
      toast.error(message);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleRequeue = async (uploadKey: string) => {
    try {
      await requeueUpload(uploadKey);
      toast.success('Upload requeued successfully');
    } catch (error) {
      toast.error('Failed to requeue upload');
    }
  };

  const handleDelete = async (uploadKey: string) => {
    if (!confirm('Are you sure you want to delete this upload?')) {
      return;
    }

    try {
      await deleteUpload(uploadKey);
      toast.success('Upload deleted successfully');
    } catch (error) {
      toast.error('Failed to delete upload');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ToastContainer>
        {toast.toasts.map((t) => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => toast.hide(t.id)} />
        ))}
      </ToastContainer>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
        <p className="text-gray-600">Manage users and uploads across the system</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            <button
              onClick={() => setSelectedTab('users')}
              className={`${
                selectedTab === 'users'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              Users ({users.length})
            </button>
            <button
              onClick={() => setSelectedTab('uploads')}
              className={`${
                selectedTab === 'uploads'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              All Uploads ({uploads.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Users Tab */}
      {selectedTab === 'users' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {isLoadingUsers ? (
            <Loading text="Loading users..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Login
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.userId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.email}</div>
                          <div className="text-sm text-gray-500">{user.userId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : user.role === 'preparer'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.lastLogin
                          ? new Date(user.lastLogin).toLocaleDateString()
                          : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Uploads Tab */}
      {selectedTab === 'uploads' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {uploads.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No uploads found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {uploads.map((upload) => (
                <div key={upload.uploadKey} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{upload.fileName}</h3>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <p>Size: {(upload.fileSize / 1024).toFixed(2)} KB</p>
                        <p>Uploaded: {new Date(upload.uploadedAt).toLocaleString()}</p>
                        <p>Uploaded by: {upload.uploadedBy}</p>
                        {upload.completedAt && (
                          <p>Completed: {new Date(upload.completedAt).toLocaleString()}</p>
                        )}
                        {upload.error && <p className="text-red-600">Error: {upload.error}</p>}
                      </div>

                      <div className="mt-2">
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
                          {upload.status}
                        </span>
                      </div>
                    </div>

                    <div className="ml-4 flex space-x-2">
                      {upload.status === 'failed' && (
                        <button
                          onClick={() => handleRequeue(upload.uploadKey)}
                          className="px-3 py-2 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        >
                          Requeue
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(upload.uploadKey)}
                        className="px-3 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
