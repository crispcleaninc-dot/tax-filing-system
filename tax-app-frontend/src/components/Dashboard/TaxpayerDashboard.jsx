import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { StatCard } from '../shared/StatCard';

export const TaxpayerDashboard = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        loadDashboard();
    }, [selectedYear]);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getTaxpayerDashboard(selectedYear);
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading your tax dashboard..." />;

    return (
        <div className="space-y-6">
            {/* Header with Year Selector */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome back, {user.firstName}!
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Here's your tax overview for {selectedYear}
                        </p>
                    </div>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                        {[2024, 2023, 2022, 2021].map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Tax Status Overview */}
            <TaxStatusCard data={dashboardData?.tax_status} />

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Income"
                    value={formatCurrency(dashboardData?.total_income || 0)}
                    icon="💰"
                    trend={dashboardData?.income_trend}
                    color="blue"
                />
                <StatCard
                    title="Tax Withheld"
                    value={formatCurrency(dashboardData?.total_withheld || 0)}
                    icon="🏛️"
                    color="purple"
                />
                <StatCard
                    title="Est. Tax Due/Refund"
                    value={formatCurrency(Math.abs(dashboardData?.estimated_balance || 0))}
                    icon={dashboardData?.estimated_balance > 0 ? "💸" : "💵"}
                    color={dashboardData?.estimated_balance > 0 ? "red" : "green"}
                    subtitle={dashboardData?.estimated_balance > 0 ? "Due" : "Refund"}
                />
                <StatCard
                    title="Effective Tax Rate"
                    value={`${(dashboardData?.effective_tax_rate || 0).toFixed(1)}%`}
                    icon="📊"
                    color="orange"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - 2/3 width */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Optimization Recommendations */}
                    <OptimizationWidget recommendations={dashboardData?.recommendations} />

                    {/* Income Sources */}
                    <IncomeSourcesWidget sources={dashboardData?.income_sources} />

                    {/* Document Status */}
                    <DocumentStatusWidget documents={dashboardData?.documents} />
                </div>

                {/* Right Column - 1/3 width */}
                <div className="space-y-6">
                    {/* Timeline & Deadlines */}
                    <TimelineWidget deadlines={dashboardData?.deadlines} />

                    {/* Tax Professional Contact */}
                    <TaxProContact professional={dashboardData?.assigned_professional} />

                    {/* Quick Actions */}
                    <QuickActionsWidget />
                </div>
            </div>
        </div>
    );
};

const TaxStatusCard = ({ data }) => {
    const getStatusColor = (status) => {
        const colors = {
            'ready_to_file': 'green',
            'in_progress': 'yellow',
            'under_review': 'blue',
            'filed': 'green',
            'needs_attention': 'red',
        };
        return colors[status] || 'gray';
    };

    const getStatusIcon = (status) => {
        const icons = {
            'ready_to_file': '✅',
            'in_progress': '⏳',
            'under_review': '👀',
            'filed': '📨',
            'needs_attention': '⚠️',
        };
        return icons[status] || '📋';
    };

    return (
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-blue-100 text-sm font-medium">Tax Return Status</p>
                    <div className="flex items-center mt-2">
                        <span className="text-3xl mr-3">{getStatusIcon(data?.status)}</span>
                        <h2 className="text-2xl font-bold">
                            {data?.status_label || 'In Progress'}
                        </h2>
                    </div>
                    {data?.last_updated && (
                        <p className="text-blue-100 text-sm mt-2">
                            Last updated: {formatDate(data.last_updated)}
                        </p>
                    )}
                </div>
                {data?.completion_percentage !== undefined && (
                    <div className="text-center">
                        <div className="text-4xl font-bold">{data.completion_percentage}%</div>
                        <div className="text-blue-100 text-sm">Complete</div>
                    </div>
                )}
            </div>

            {/* Progress Bar */}
            {data?.completion_percentage !== undefined && (
                <div className="mt-4">
                    <div className="bg-blue-400 rounded-full h-2">
                        <div
                            className="bg-white rounded-full h-2 transition-all duration-500"
                            style={{ width: `${data.completion_percentage}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Action Items */}
            {data?.action_items && data.action_items.length > 0 && (
                <div className="mt-4 pt-4 border-t border-blue-400">
                    <p className="text-sm font-medium mb-2">Next Steps:</p>
                    <ul className="space-y-1">
                        {data.action_items.slice(0, 3).map((item, idx) => (
                            <li key={idx} className="text-sm text-blue-100">
                                • {item}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

const OptimizationWidget = ({ recommendations }) => {
    if (!recommendations || recommendations.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Tax Optimization</h3>
                <p className="text-gray-600">No recommendations available yet.</p>
            </div>
        );
    }

    const totalSavings = recommendations.reduce((sum, r) => sum + (r.potential_savings || 0), 0);

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">💡 Tax Savings Opportunities</h3>
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    Save up to {formatCurrency(totalSavings)}
                </span>
            </div>

            <div className="space-y-4">
                {recommendations.map((rec, idx) => (
                    <OptimizationCard key={idx} recommendation={rec} />
                ))}
            </div>
        </div>
    );
};

const OptimizationCard = ({ recommendation }) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">{recommendation.icon || '💡'}</span>
                        <h4 className="font-semibold text-gray-900">{recommendation.title}</h4>
                        {recommendation.priority && (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                                recommendation.priority === 'high' ? 'bg-red-100 text-red-800' :
                                recommendation.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-blue-100 text-blue-800'
                            }`}>
                                {recommendation.priority}
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{recommendation.description}</p>

                    <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                            <span className="font-medium text-green-600">
                                {formatCurrency(recommendation.potential_savings || 0)}
                            </span>
                            <span className="text-gray-500">potential savings</span>
                        </div>
                        {recommendation.difficulty && (
                            <div className="flex items-center gap-1">
                                <span className="text-gray-500">Difficulty:</span>
                                <span className="font-medium">{recommendation.difficulty}</span>
                            </div>
                        )}
                    </div>

                    {expanded && recommendation.steps && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <h5 className="font-medium text-gray-900 mb-2">How to implement:</h5>
                            <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
                                {recommendation.steps.map((step, idx) => (
                                    <li key={idx}>{step}</li>
                                ))}
                            </ol>
                            {recommendation.deadline && (
                                <p className="mt-3 text-sm text-orange-600">
                                    ⏰ Deadline: {formatDate(recommendation.deadline)}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-4 flex gap-2">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    {expanded ? 'Show Less' : 'Learn More'}
                </button>
                <button className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                    Apply This
                </button>
            </div>
        </div>
    );
};

const IncomeSourcesWidget = ({ sources }) => {
    if (!sources || sources.length === 0) return null;

    const totalIncome = sources.reduce((sum, source) => sum + (source.amount || 0), 0);

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">💼 Income Sources</h3>

            <div className="space-y-4">
                {sources.map((source, idx) => {
                    const percentage = totalIncome > 0 ? ((source.amount / totalIncome) * 100).toFixed(1) : 0;
                    return (
                        <div key={idx} className="space-y-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <span className="text-xl">{source.icon || '💰'}</span>
                                    <span className="font-medium text-gray-900">{source.name}</span>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold">{formatCurrency(source.amount || 0)}</div>
                                    <div className="text-sm text-gray-500">{percentage}%</div>
                                </div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-blue-600 rounded-full h-2 transition-all duration-500"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                            {source.documents_count !== undefined && (
                                <div className="text-xs text-gray-500">
                                    {source.documents_count} document{source.documents_count !== 1 ? 's' : ''} received
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const DocumentStatusWidget = ({ documents }) => {
    const getStatusBadge = (status) => {
        const badges = {
            'received': { color: 'green', label: 'Received', icon: '✅' },
            'pending': { color: 'yellow', label: 'Pending', icon: '⏳' },
            'missing': { color: 'red', label: 'Missing', icon: '❌' },
            'under_review': { color: 'blue', label: 'Under Review', icon: '👀' },
        };
        return badges[status] || { color: 'gray', label: status, icon: '📄' };
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">📁 Document Checklist</h3>

            <div className="space-y-3">
                {documents?.map((doc, idx) => {
                    const badge = getStatusBadge(doc.status);
                    return (
                        <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{badge.icon}</span>
                                <div>
                                    <div className="font-medium text-gray-900">{doc.name}</div>
                                    {doc.description && (
                                        <div className="text-sm text-gray-500">{doc.description}</div>
                                    )}
                                </div>
                            </div>
                            <span className={`px-3 py-1 text-xs font-medium rounded-full bg-${badge.color}-100 text-${badge.color}-800`}>
                                {badge.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const TimelineWidget = ({ deadlines }) => {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📅 Important Dates</h3>

            <div className="space-y-3">
                {deadlines?.map((deadline, idx) => (
                    <div key={idx} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                        <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-xl">{deadline.icon || '📆'}</span>
                        </div>
                        <div className="flex-1">
                            <div className="font-medium text-gray-900">{deadline.title}</div>
                            <div className="text-sm text-gray-600">{formatDate(deadline.date)}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TaxProContact = ({ professional }) => {
    if (!professional) return null;

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">👤 Your Tax Professional</h3>

            <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-xl">{professional.initials || '👤'}</span>
                </div>
                <div>
                    <div className="font-medium text-gray-900">{professional.name}</div>
                    <div className="text-sm text-gray-600">{professional.title}</div>
                </div>
            </div>

            <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm font-medium">
                    Send Message
                </button>
                <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
                    Schedule Call
                </button>
            </div>
        </div>
    );
};

const QuickActionsWidget = () => {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">⚡ Quick Actions</h3>

            <div className="space-y-2">
                <button className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-3">
                    <span className="text-2xl">📤</span>
                    <div>
                        <div className="font-medium text-gray-900">Upload Document</div>
                        <div className="text-xs text-gray-500">W-2, 1099, receipts</div>
                    </div>
                </button>
                <button className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-3">
                    <span className="text-2xl">📊</span>
                    <div>
                        <div className="font-medium text-gray-900">View Tax Forms</div>
                        <div className="text-xs text-gray-500">Draft and final returns</div>
                    </div>
                </button>
                <button className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-3">
                    <span className="text-2xl">💬</span>
                    <div>
                        <div className="font-medium text-gray-900">Ask a Question</div>
                        <div className="text-xs text-gray-500">Get tax advice</div>
                    </div>
                </button>
            </div>
        </div>
    );
};
