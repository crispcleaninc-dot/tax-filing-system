import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';

export const AdminDashboard = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeView, setActiveView] = useState('overview'); // overview, users, integrations, billing, analytics, settings

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getAdminDashboard();
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading admin dashboard..." />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-lg shadow-lg p-6 text-white">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold">Admin Control Panel</h1>
                        <p className="mt-1 opacity-90">System-wide management and analytics</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-gray-100 font-medium">
                            System Health
                        </button>
                        <button className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-400">
                            Settings
                        </button>
                    </div>
                </div>

                {/* System Status Indicators */}
                <div className="grid grid-cols-4 gap-4 mt-6">
                    {[
                        { label: 'API Status', value: 'Operational', color: 'green' },
                        { label: 'DB Performance', value: '98%', color: 'green' },
                        { label: 'Integration Sync', value: 'Active', color: 'green' },
                        { label: 'Error Rate', value: '0.02%', color: 'green' },
                    ].map((metric, idx) => (
                        <div key={idx} className="bg-white bg-opacity-20 rounded-lg p-3">
                            <div className="text-sm opacity-90">{metric.label}</div>
                            <div className="text-xl font-bold mt-1">{metric.value}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* KPI Overview */}
            <AdminKPIGrid data={dashboardData?.kpis} />

            {/* Navigation Tabs */}
            <div className="bg-white rounded-lg shadow">
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {[
                            { id: 'overview', label: 'Overview', icon: '📊' },
                            { id: 'users', label: 'Users', icon: '👥' },
                            { id: 'integrations', label: 'Integrations', icon: '🔗' },
                            { id: 'billing', label: 'Billing', icon: '💳' },
                            { id: 'analytics', label: 'Analytics', icon: '📈' },
                            { id: 'settings', label: 'Settings', icon: '⚙️' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveView(tab.id)}
                                className={`
                                    py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap
                                    ${activeView === tab.id
                                        ? 'border-purple-600 text-purple-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                                `}
                            >
                                <span className="mr-2">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {activeView === 'overview' && <AdminOverviewTab data={dashboardData} />}
                    {activeView === 'users' && <UsersManagementTab data={dashboardData?.users} />}
                    {activeView === 'integrations' && <IntegrationsHealthTab data={dashboardData?.integrations} />}
                    {activeView === 'billing' && <BillingManagementTab data={dashboardData?.billing} />}
                    {activeView === 'analytics' && <SystemAnalyticsTab data={dashboardData?.analytics} />}
                    {activeView === 'settings' && <SystemSettingsTab data={dashboardData?.settings} />}
                </div>
            </div>
        </div>
    );
};

const AdminKPIGrid = ({ data }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <KPICard title="Total Users" value={data?.total_users} icon="👥" trend={data?.user_growth} color="blue" />
            <KPICard title="Active Businesses" value={data?.active_businesses} icon="🏢" color="green" />
            <KPICard title="MRR" value={formatCurrency(data?.mrr)} icon="💰" trend={data?.revenue_growth} color="purple" />
            <KPICard title="Returns Filed YTD" value={data?.returns_filed_ytd} icon="📄" color="orange" />
            <KPICard title="API Uptime" value={`${data?.api_uptime}%`} icon="⚡" color="green" />
            <KPICard title="Support Tickets" value={data?.open_tickets} icon="🎫" color="red" />
        </div>
    );
};

const KPICard = ({ title, value, icon, trend, color }) => {
    const colorClasses = {
        blue: 'bg-blue-50 border-blue-200 text-blue-900',
        green: 'bg-green-50 border-green-200 text-green-900',
        purple: 'bg-purple-50 border-purple-200 text-purple-900',
        orange: 'bg-orange-50 border-orange-200 text-orange-900',
        red: 'bg-red-50 border-red-200 text-red-900',
    };

    return (
        <div className={`${colorClasses[color]} border rounded-lg p-4`}>
            <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{icon}</span>
                {trend && (
                    <span className={`text-xs font-semibold ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <div className="text-2xl font-bold">{value}</div>
            <div className="text-sm opacity-75 mt-1">{title}</div>
        </div>
    );
};

const AdminOverviewTab = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* System Health Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SystemHealthWidget health={data?.system_health} />
                <RealtimeActivityWidget activity={data?.realtime_activity} />
            </div>

            {/* Growth Metrics */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Growth Metrics</h3>
                <div className="grid grid-cols-4 gap-6">
                    {data?.growth_metrics?.map((metric, idx) => (
                        <div key={idx} className="text-center">
                            <div className="text-3xl font-bold text-gray-900">{metric.value}</div>
                            <div className="text-sm text-gray-600 mt-1">{metric.label}</div>
                            <div className={`text-sm mt-1 ${metric.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {metric.change > 0 ? '↑' : '↓'} {Math.abs(metric.change)}%
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Critical Alerts */}
            <CriticalAlertsWidget alerts={data?.critical_alerts} />

            {/* Recent Activity Log */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Admin Actions</h3>
                <div className="space-y-2">
                    {data?.recent_admin_actions?.map((action, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg text-sm">
                            <div className="flex items-center gap-3">
                                <span className="text-lg">{action.icon}</span>
                                <div>
                                    <span className="font-medium text-gray-900">{action.admin_name}</span>
                                    <span className="text-gray-600"> {action.action}</span>
                                </div>
                            </div>
                            <span className="text-gray-500">{action.time_ago}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const SystemHealthWidget = ({ health }) => {
    const getHealthColor = (score) => {
        if (score >= 95) return 'green';
        if (score >= 80) return 'yellow';
        return 'red';
    };

    const color = getHealthColor(health?.overall_score);

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">System Health</h3>

            <div className="flex items-center justify-center mb-6">
                <div className="relative w-40 h-40">
                    <svg className="transform -rotate-90 w-40 h-40">
                        <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-200" />
                        <circle
                            cx="80"
                            cy="80"
                            r="70"
                            stroke="currentColor"
                            strokeWidth="10"
                            fill="transparent"
                            strokeDasharray={`${2 * Math.PI * 70}`}
                            strokeDashoffset={`${2 * Math.PI * 70 * (1 - health?.overall_score / 100)}`}
                            className={`text-${color}-600 transition-all duration-1000`}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className="text-4xl font-bold text-gray-900">{health?.overall_score}</div>
                        <div className="text-sm text-gray-600">Health Score</div>
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                {health?.components?.map((comp, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full bg-${getHealthColor(comp.status)}-500`} />
                            <span className="text-sm text-gray-700">{comp.name}</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{comp.status}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const RealtimeActivityWidget = ({ activity }) => {
    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Real-time Activity</h3>

            <div className="space-y-4">
                {activity?.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                            item.type === 'success' ? 'bg-green-500' :
                            item.type === 'error' ? 'bg-red-500' :
                            'bg-blue-500'
                        } animate-pulse`} />
                        <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{item.event}</div>
                            <div className="text-xs text-gray-600 mt-1">{item.details}</div>
                            <div className="text-xs text-gray-500 mt-1">{item.timestamp}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CriticalAlertsWidget = ({ alerts }) => {
    if (!alerts || alerts.length === 0) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">✅</span>
                    <div>
                        <h4 className="font-semibold text-green-900">All Systems Operational</h4>
                        <p className="text-sm text-green-700">No critical alerts at this time</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-6">⚠️ Critical Alerts</h3>
            <div className="space-y-3">
                {alerts.map((alert, idx) => (
                    <div key={idx} className={`flex items-start gap-4 p-4 border rounded-lg ${
                        alert.severity === 'critical' ? 'bg-red-50 border-red-200' :
                        'bg-yellow-50 border-yellow-200'
                    }`}>
                        <span className="text-2xl">{alert.icon}</span>
                        <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                            <div className="text-xs text-gray-500 mt-2">{alert.time_ago}</div>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap">
                            Resolve
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const UsersManagementTab = ({ data }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    return (
        <div className="space-y-6">
            {/* User Stats */}
            <div className="grid grid-cols-4 gap-4">
                {[
                    { label: 'Total Users', value: data?.total_users, color: 'blue' },
                    { label: 'Active Today', value: data?.active_today, color: 'green' },
                    { label: 'New This Month', value: data?.new_this_month, color: 'purple' },
                    { label: 'Churned', value: data?.churned, color: 'red' },
                ].map((stat, idx) => (
                    <div key={idx} className={`bg-${stat.color}-50 border border-${stat.color}-200 rounded-lg p-4`}>
                        <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                        <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* User Management Table */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-900">User Management</h3>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg w-64"
                        />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded-lg"
                        >
                            <option value="all">All Roles</option>
                            <option value="taxpayer">Taxpayers</option>
                            <option value="business_owner">Business Owners</option>
                            <option value="tax_professional">Tax Professionals</option>
                            <option value="admin">Admins</option>
                        </select>
                        <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                            + Add User
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Active</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data?.users?.map((user) => (
                                <tr key={user.user_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                                                <span className="text-sm font-bold text-purple-600">
                                                    {user.first_name?.[0]}{user.last_name?.[0]}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">
                                                    {user.first_name} {user.last_name}
                                                </div>
                                                <div className="text-sm text-gray-600">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                            user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {user.last_active_ago}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {formatDate(user.created_at)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                        <button className="text-purple-600 hover:text-purple-900 mr-3">Edit</button>
                                        <button className="text-red-600 hover:text-red-900">Suspend</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const IntegrationsHealthTab = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Integration Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data?.integrations?.map((integration, idx) => (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg p-6">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">{integration.icon}</span>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{integration.name}</h4>
                                    <p className="text-sm text-gray-600">{integration.connections_count} connections</p>
                                </div>
                            </div>
                            <div className={`w-3 h-3 rounded-full ${
                                integration.status === 'healthy' ? 'bg-green-500' :
                                integration.status === 'degraded' ? 'bg-yellow-500' :
                                'bg-red-500'
                            }`} />
                        </div>

                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Success Rate:</span>
                                <span className="font-medium">{integration.success_rate}%</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Avg Response:</span>
                                <span className="font-medium">{integration.avg_response_time}ms</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Last Sync:</span>
                                <span className="font-medium">{integration.last_sync_ago}</span>
                            </div>
                        </div>

                        {integration.recent_errors > 0 && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                                {integration.recent_errors} errors in last 24h
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* API Rate Limits */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">API Rate Limit Usage</h3>
                <div className="space-y-4">
                    {data?.rate_limits?.map((limit, idx) => (
                        <div key={idx}>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-medium text-gray-900">{limit.name}</span>
                                <span className="text-gray-600">{limit.used} / {limit.limit} requests</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className={`rounded-full h-2 ${
                                        limit.percentage > 90 ? 'bg-red-600' :
                                        limit.percentage > 75 ? 'bg-yellow-600' :
                                        'bg-green-600'
                                    }`}
                                    style={{ width: `${limit.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const BillingManagementTab = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Revenue Overview */}
            <div className="grid grid-cols-4 gap-4">
                {[
                    { label: 'MRR', value: formatCurrency(data?.mrr), change: '+12%', color: 'purple' },
                    { label: 'ARR', value: formatCurrency(data?.arr), change: '+18%', color: 'blue' },
                    { label: 'Churn Rate', value: `${data?.churn_rate}%`, change: '-0.5%', color: 'green' },
                    { label: 'LTV', value: formatCurrency(data?.ltv), change: '+8%', color: 'orange' },
                ].map((metric, idx) => (
                    <div key={idx} className={`bg-${metric.color}-50 border border-${metric.color}-200 rounded-lg p-6`}>
                        <div className="text-sm text-gray-600">{metric.label}</div>
                        <div className="text-3xl font-bold text-gray-900 mt-2">{metric.value}</div>
                        <div className="text-sm text-green-600 mt-1">{metric.change}</div>
                    </div>
                ))}
            </div>

            {/* Subscription Breakdown */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Subscription Tiers</h3>
                <div className="grid grid-cols-3 gap-6">
                    {data?.tiers?.map((tier, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-4">
                            <h4 className="font-semibold text-gray-900 mb-2">{tier.name}</h4>
                            <div className="text-3xl font-bold text-gray-900 mb-4">
                                {tier.subscriber_count}
                            </div>
                            <div className="text-sm text-gray-600">
                                {formatCurrency(tier.mrr)} MRR
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Transactions</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data?.recent_transactions?.map((txn, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatDate(txn.date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {txn.customer_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {txn.description}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900">
                                        {formatCurrency(txn.amount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                                            txn.status === 'succeeded' ? 'bg-green-100 text-green-800' :
                                            txn.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>
                                            {txn.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const SystemAnalyticsTab = ({ data }) => {
    return (
        <div className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">System Analytics</h3>
                <div className="text-center py-12 text-gray-500">
                    <p className="text-lg">Advanced analytics dashboard</p>
                    <p className="text-sm mt-2">Integration with analytics library needed</p>
                </div>
            </div>
        </div>
    );
};

const SystemSettingsTab = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Feature Flags */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Feature Flags</h3>
                <div className="space-y-3">
                    {data?.feature_flags?.map((flag, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div>
                                <h4 className="font-semibold text-gray-900">{flag.name}</h4>
                                <p className="text-sm text-gray-600 mt-1">{flag.description}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" checked={flag.enabled} className="sr-only peer" />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            {/* System Configuration */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">System Configuration</h3>
                <div className="space-y-4">
                    {data?.system_config?.map((config, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div>
                                <div className="font-medium text-gray-900">{config.key}</div>
                                <div className="text-sm text-gray-600 mt-1">{config.description}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-mono text-sm text-gray-900">{config.value}</div>
                                <button className="text-sm text-purple-600 hover:text-purple-700 mt-1">Edit</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
