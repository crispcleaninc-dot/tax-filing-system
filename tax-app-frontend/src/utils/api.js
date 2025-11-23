/**
 * API Client Utility
 * Handles all HTTP requests to the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Makes an HTTP request to the backend API
 * @param {string} endpoint - API endpoint (e.g., '/api/v1/auth/login')
 * @param {object} options - Fetch options
 * @returns {Promise<any>} Response data
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
}

/**
 * Authentication API
 */
export const authAPI = {
  /**
   * Login user
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user, token}>}
   */
  login: async (email, password) => {
    const data = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('authToken', data.token);
    }

    return data;
  },

  /**
   * Register new user
   * @param {object} userData - User registration data
   * @returns {Promise<{user, token}>}
   */
  register: async (userData) => {
    const data = await apiRequest('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('authToken', data.token);
    }

    return data;
  },

  /**
   * Get current user profile
   * @returns {Promise<object>} User profile
   */
  getProfile: async () => {
    return await apiRequest('/api/v1/auth/profile');
  },

  /**
   * Logout user
   */
  logout: () => {
    localStorage.removeItem('authToken');
  },
};

/**
 * Dashboard API
 */
export const dashboardAPI = {
  /**
   * Get taxpayer dashboard data
   * @param {string} taxpayerId
   * @param {number} taxYear
   * @returns {Promise<object>}
   */
  getTaxpayerDashboard: async (taxpayerId, taxYear = 2024) => {
    return await apiRequest(`/api/v1/dashboard/taxpayer?taxpayer_id=${taxpayerId}&tax_year=${taxYear}`);
  },

  /**
   * Get business dashboard data
   * @param {string} businessId
   * @param {number} taxYear
   * @returns {Promise<object>}
   */
  getBusinessDashboard: async (businessId, taxYear = 2024) => {
    return await apiRequest(`/api/v1/dashboard/business/${businessId}?tax_year=${taxYear}`);
  },

  /**
   * Get tax professional dashboard data
   * @returns {Promise<object>}
   */
  getTaxProDashboard: async () => {
    return await apiRequest('/api/v1/dashboard/professional');
  },

  /**
   * Get admin dashboard data
   * @returns {Promise<object>}
   */
  getAdminDashboard: async () => {
    return await apiRequest('/api/v1/dashboard/admin');
  },

  /**
   * Get admin metrics
   * @returns {Promise<object>}
   */
  getAdminMetrics: async () => {
    return await apiRequest('/api/v1/dashboard/admin/metrics');
  },
};

/**
 * Integration API
 */
export const integrationAPI = {
  /**
   * Get Finch authorization URL
   * @returns {Promise<{url: string}>}
   */
  getFinchAuthUrl: async () => {
    return await apiRequest('/api/v1/integrations/finch/auth-url');
  },

  /**
   * Exchange Finch code for access token
   * @param {string} code
   * @returns {Promise<object>}
   */
  exchangeFinchCode: async (code) => {
    return await apiRequest('/api/v1/integrations/finch/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  /**
   * Sync Finch data
   * @param {string} connectionId
   * @returns {Promise<object>}
   */
  syncFinchData: async (connectionId) => {
    return await apiRequest(`/api/v1/integrations/finch/sync/${connectionId}`, {
      method: 'POST',
    });
  },
};

/**
 * Utility function to check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('authToken');
};

/**
 * Get stored auth token
 * @returns {string|null}
 */
export const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

export default {
  authAPI,
  dashboardAPI,
  integrationAPI,
  isAuthenticated,
  getAuthToken,
};
