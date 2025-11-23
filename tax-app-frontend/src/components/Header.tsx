import { Link } from 'react-router-dom';
import type { User, UserRole } from '@/types';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

const roleColors: Record<UserRole, string> = {
  admin: 'bg-purple-100 text-purple-800',
  preparer: 'bg-blue-100 text-blue-800',
  taxpayer: 'bg-green-100 text-green-800',
};

export function Header({ user, onLogout }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <svg
              className="w-8 h-8 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h1 className="text-2xl font-bold text-gray-900">Tax Filing System</h1>
          </Link>

          {user && (
            <nav className="flex items-center space-x-6">
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/upload"
                className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                Upload
              </Link>
              <Link
                to="/status"
                className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                Status
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
                >
                  Admin
                </Link>
              )}

              <div className="flex items-center space-x-4 pl-6 border-l border-gray-200">
                <div className="text-right">
                  <p className="text-sm text-gray-600">{user.email}</p>
                  <span
                    className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                      roleColors[user.role]
                    }`}
                  >
                    {user.role.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Logout
                </button>
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
