import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Dashboard Components - Enhanced versions with full HTML feature parity
import { TaxpayerDashboardEnhanced as TaxpayerDashboard } from './components/Dashboard/TaxpayerDashboardEnhanced';
import { BusinessOwnerDashboardEnhanced as BusinessOwnerDashboard } from './components/Dashboard/BusinessOwnerDashboardEnhanced';
import { TaxProfessionalDashboard } from './components/Dashboard/TaxProfessionalDashboard';
import { AdminDashboard } from './components/Dashboard/AdminDashboard';

// Auth Components
import { Login } from './components/Login';

// Integration Components
import IntegrationHub from './components/IntegrationHub';
import FinchConnect from './components/FinchConnect';
import FinchCallback from './components/FinchCallback';

// Shared Components
import { LoadingSpinner } from './components/shared/LoadingSpinner';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

// Dashboard Router - routes to correct dashboard based on role
const DashboardRouter = () => {
    const { user } = useAuth();

    if (user.role === 'taxpayer') {
        return <TaxpayerDashboard />;
    }

    if (user.role === 'business_owner') {
        return <BusinessOwnerDashboard />;
    }

    if (user.role === 'tax_professional') {
        return <TaxProfessionalDashboard />;
    }

    if (user.role === 'admin') {
        return <AdminDashboard />;
    }

    return <Navigate to="/login" replace />;
};

function AppRoutes() {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
                path="/dashboard"
                element={
                    <ProtectedRoute>
                        <DashboardRouter />
                    </ProtectedRoute>
                }
            />

            {/* Integration Routes */}
            <Route
                path="/integrations"
                element={
                    <ProtectedRoute>
                        <IntegrationHub />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/integrations/finch/connect"
                element={
                    <ProtectedRoute>
                        <FinchConnect />
                    </ProtectedRoute>
                }
            />
            <Route path="/integrations/finch/callback" element={<FinchCallback />} />

            {/* Admin Only Routes */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Default Route */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* 404 */}
            <Route path="*" element={<div>404 - Page Not Found</div>} />
        </Routes>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </Router>
    );
}

export default App;
