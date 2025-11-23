import React from 'react';

export const StatCard = ({
    title,
    value,
    icon,
    trend,
    color = 'blue',
    subtitle,
    onClick
}) => {
    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        purple: 'from-purple-500 to-purple-600',
        green: 'from-green-500 to-green-600',
        red: 'from-red-500 to-red-600',
        orange: 'from-orange-500 to-orange-600',
        teal: 'from-teal-500 to-teal-600',
    };

    const getTrendIcon = (trend) => {
        if (!trend) return null;
        if (trend > 0) return '↗';
        if (trend < 0) return '↘';
        return '→';
    };

    const getTrendColor = (trend) => {
        if (!trend) return 'text-gray-400';
        if (trend > 0) return 'text-green-400';
        if (trend < 0) return 'text-red-400';
        return 'text-gray-400';
    };

    return (
        <div
            className={`bg-gradient-to-br ${colorClasses[color]} rounded-lg shadow-lg p-6 text-white ${onClick ? 'cursor-pointer hover:shadow-xl transition-shadow' : ''}`}
            onClick={onClick}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-white/80 text-sm font-medium">{title}</p>
                    <h3 className="text-3xl font-bold mt-2">{value}</h3>
                    {subtitle && (
                        <p className="text-white/70 text-xs mt-1">{subtitle}</p>
                    )}
                </div>
                {icon && (
                    <div className="text-4xl opacity-80">{icon}</div>
                )}
            </div>
            {trend !== undefined && (
                <div className="mt-4 flex items-center text-sm">
                    <span className={getTrendColor(trend)}>{getTrendIcon(trend)}</span>
                    <span className="ml-1 text-white/90">
                        {Math.abs(trend)}% vs last period
                    </span>
                </div>
            )}
        </div>
    );
};
