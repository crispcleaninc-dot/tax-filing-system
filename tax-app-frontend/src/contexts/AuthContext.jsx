import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, isAuthenticated as checkAuth } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedEntity, setSelectedEntity] = useState(null); // For business owners with multiple entities

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            // Check for demo mode from URL
            const urlParams = new URLSearchParams(window.location.search);
            const demoRole = urlParams.get('role');

            if (demoRole) {
                // Demo mode - create mock user based on role
                const demoUser = {
                    userId: 'demo-' + demoRole,
                    name: demoRole === 'taxpayer' ? 'Michael Anderson' :
                          demoRole === 'business_owner' ? 'John Smith' :
                          demoRole === 'tax_professional' ? 'Jennifer Martinez' :
                          'Admin User',
                    firstName: demoRole === 'taxpayer' ? 'Michael' :
                               demoRole === 'business_owner' ? 'John' :
                               demoRole === 'tax_professional' ? 'Jennifer' :
                               'Admin',
                    lastName: demoRole === 'taxpayer' ? 'Anderson' :
                              demoRole === 'business_owner' ? 'Smith' :
                              demoRole === 'tax_professional' ? 'Martinez' :
                              'User',
                    role: demoRole,
                    email: `demo@${demoRole}.com`,
                };

                setUser(demoUser);
                setLoading(false);
                return;
            }

            // Check if authenticated
            if (!checkAuth()) {
                setLoading(false);
                return;
            }

            // Load user profile from backend
            const userData = await authAPI.getProfile();
            setUser(userData);

            // Set default entity for business owners
            if (userData.role === 'business_owner' && userData.entities?.length > 0) {
                setSelectedEntity(userData.entities[0]);
            }
        } catch (error) {
            console.error('Failed to load user:', error);
            authAPI.logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await authAPI.login(email, password);
            setUser(response.user);
            return response.user;
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    };

    const logout = () => {
        authAPI.logout();
        setUser(null);
        setSelectedEntity(null);
    };

    const switchEntity = (entity) => {
        setSelectedEntity(entity);
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            selectedEntity,
            login,
            logout,
            switchEntity,
            isAuthenticated: !!user,
            isTaxpayer: user?.role === 'taxpayer',
            isBusinessOwner: user?.role === 'business_owner',
            isTaxProfessional: user?.role === 'tax_professional',
            isAdmin: user?.role === 'admin',
        }}>
            {children}
        </AuthContext.Provider>
    );
};
