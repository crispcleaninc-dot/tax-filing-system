// Currency formatting
export const formatCurrency = (amount, options = {}) => {
    if (amount === null || amount === undefined) return '$0.00';

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        ...options
    }).format(amount);
};

// Date formatting
export const formatDate = (date, options = {}) => {
    if (!date) return '';

    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...options
    }).format(dateObj);
};

export const formatDateTime = (date) => {
    if (!date) return '';

    const dateObj = typeof date === 'string' ? new Date(date) : date;

    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(dateObj);
};

// Number formatting
export const formatNumber = (num, decimals = 0) => {
    if (num === null || num === undefined) return '0';

    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(num);
};

export const formatPercent = (value, decimals = 1) => {
    if (value === null || value === undefined) return '0%';

    return `${formatNumber(value, decimals)}%`;
};

// SSN formatting
export const formatSSN = (ssn) => {
    if (!ssn) return '';

    // Remove all non-digits
    const cleaned = ssn.replace(/\D/g, '');

    // Format as XXX-XX-XXXX
    if (cleaned.length === 9) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 5)}-${cleaned.slice(5)}`;
    }

    return ssn;
};

// Mask SSN (show last 4 only)
export const maskSSN = (ssn) => {
    if (!ssn) return '';

    const cleaned = ssn.replace(/\D/g, '');

    if (cleaned.length === 9) {
        return `XXX-XX-${cleaned.slice(5)}`;
    }

    return 'XXX-XX-XXXX';
};

// EIN formatting
export const formatEIN = (ein) => {
    if (!ein) return '';

    const cleaned = ein.replace(/\D/g, '');

    if (cleaned.length === 9) {
        return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
    }

    return ein;
};

// Phone formatting
export const formatPhone = (phone) => {
    if (!phone) return '';

    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }

    return phone;
};

// File size formatting
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

// Relative time formatting
export const formatRelativeTime = (date) => {
    if (!date) return '';

    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor((now - dateObj) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;

    return formatDate(dateObj);
};
