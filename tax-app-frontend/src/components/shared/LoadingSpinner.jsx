import React from 'react';

export const LoadingSpinner = ({ message = 'Loading...', size = 'large' }) => {
    const sizeClasses = {
        small: 'w-8 h-8',
        medium: 'w-12 h-12',
        large: 'w-16 h-16'
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <div className={`${sizeClasses[size]} animate-spin`}>
                <svg className="w-full h-full text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            </div>
            {message && (
                <p className="mt-4 text-gray-600 font-medium">{message}</p>
            )}
        </div>
    );
};

export const InlineSpinner = ({ size = 'small' }) => {
    const sizeClasses = {
        small: 'w-4 h-4',
        medium: 'w-6 h-6'
    };

    return (
        <div className={`${sizeClasses[size]} animate-spin`}>
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        </div>
    );
};
