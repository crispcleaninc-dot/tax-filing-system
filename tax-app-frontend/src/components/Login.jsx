import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickLogin = async (role) => {
        setError('');
        setLoading(true);

        const credentials = {
            taxpayer: { email: 'taxpayer@tax.com', password: 'taxpayer123' },
            business_owner: { email: 'taxpayer@tax.com', password: 'taxpayer123' }, // Will use demo mode
            tax_professional: { email: 'preparer@tax.com', password: 'preparer123' },
            admin: { email: 'admin@tax.com', password: 'admin123' },
        };

        const cred = credentials[role];

        try {
            await login(cred.email, cred.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleDemoMode = (role) => {
        window.location.href = `/dashboard?role=${role}`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-lg shadow-2xl max-w-md w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Tax Dashboard</h1>
                    <p className="text-gray-600">Sign in to access your account</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 font-medium transition-colors"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500">Or use quick login</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <button
                        onClick={() => handleQuickLogin('taxpayer')}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-white border-2 border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 text-sm font-medium transition-colors"
                    >
                        🧑 Taxpayer (taxpayer@tax.com)
                    </button>

                    <button
                        onClick={() => handleDemoMode('business_owner')}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-white border-2 border-indigo-500 text-indigo-600 rounded-lg hover:bg-indigo-50 disabled:opacity-50 text-sm font-medium transition-colors"
                    >
                        🏢 Business Owner (Demo Mode)
                    </button>

                    <button
                        onClick={() => handleQuickLogin('tax_professional')}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-white border-2 border-purple-500 text-purple-600 rounded-lg hover:bg-purple-50 disabled:opacity-50 text-sm font-medium transition-colors"
                    >
                        👔 Tax Professional (preparer@tax.com)
                    </button>

                    <button
                        onClick={() => handleQuickLogin('admin')}
                        disabled={loading}
                        className="w-full px-4 py-2 bg-white border-2 border-gray-500 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm font-medium transition-colors"
                    >
                        ⚙️ Admin (admin@tax.com)
                    </button>
                </div>

                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-500">
                        Demo credentials: Use quick login buttons above
                    </p>
                </div>
            </div>
        </div>
    );
};
