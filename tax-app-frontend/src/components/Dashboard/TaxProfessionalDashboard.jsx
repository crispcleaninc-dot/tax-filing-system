import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate, formatRelativeTime } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { StatCard } from '../shared/StatCard';

export const TaxProfessionalDashboard = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedView, setSelectedView] = useState('clients'); // clients, pipeline, team, reports
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        search: ''
    });

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getTaxProfessionalDashboard();
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading professional dashboard..." />;

    return (
        <div className="space-y-6">
            {/* Professional Header */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Welcome back, {user.firstName}!
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Tax Professional Dashboard • {dashboardData?.client_count || 0} Active Clients
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
                            + New Client
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                            Export Report
                        </button>
                    </div>
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatCard
                    title="Active Clients"
                    value={dashboardData?.client_count || 0}
                    icon="👥"
                    color="blue"
                />
                <StatCard
                    title="Returns Pending"
                    value={dashboardData?.pending_returns || 0}
                    icon="📋"
                    color="orange"
                />
                <StatCard
                    title="Returns Filed (YTD)"
                    value={dashboardData?.filed_ytd || 0}
                    icon="✅"
                    color="green"
                    trend={dashboardData?.filed_trend}
                />
                <StatCard
                    title="Billable Hours"
                    value={dashboardData?.billable_hours || 0}
                    icon="⏰"
                    color="purple"
                    subtitle="this month"
                />
                <StatCard
                    title="Revenue (MTD)"
                    value={formatCurrency(dashboardData?.revenue_mtd || 0)}
                    icon="💰"
                    color="teal"
                    trend={dashboardData?.revenue_trend}
                />
            </div>

            {/* View Tabs */}
            <div className="bg-white rounded-lg shadow">
                <div className="border-b border-gray-200">
                    <nav className="flex -mb-px">
                        {[
                            { id: 'clients', label: 'Client Portfolio', icon: '👥' },
                            { id: 'pipeline', label: 'Work Pipeline', icon: '📊' },
                            { id: 'team', label: 'Team Activity', icon: '👨‍💼' },
                            { id: 'reports', label: 'Reports & Analytics', icon: '📈' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setSelectedView(tab.id)}
                                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                                    selectedView === tab.id
                                        ? 'border-teal-600 text-teal-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <span className="mr-2">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Content based on selected view */}
            {selectedView === 'clients' && (
                <ClientPortfolioView
                    data={dashboardData?.clients}
                    filters={filters}
                    setFilters={setFilters}
                />
            )}
            {selectedView === 'pipeline' && <WorkPipelineView data={dashboardData?.pipeline} />}
            {selectedView === 'team' && <TeamActivityView data={dashboardData?.team} />}
            {selectedView === 'reports' && <ReportsView data={dashboardData?.analytics} />}
        </div>
    );
};

const ClientPortfolioView = ({ data, filters, setFilters }) => {
    const [clients, setClients] = useState(data || []);

    useEffect(() => {
        // Filter clients based on current filters
        let filtered = data || [];

        if (filters.status !== 'all') {
            filtered = filtered.filter(c => c.status === filters.status);
        }
        if (filters.priority !== 'all') {
            filtered = filtered.filter(c => c.priority === filters.priority);
        }
        if (filters.search) {
            filtered = filtered.filter(c =>
                c.name.toLowerCase().includes(filters.search.toLowerCase())
            );
        }

        setClients(filtered);
    }, [data, filters]);

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex gap-4 items-center">
                    <input
                        type="text"
                        placeholder="Search clients..."
                        value={filters.search}
                        onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="under_review">Under Review</option>
                        <option value="filed">Filed</option>
                    </select>
                    <select
                        value={filters.priority}
                        onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg"
                    >
                        <option value="all">All Priority</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>
            </div>

            {/* Client List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Est. Refund/Due</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Activity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {clients.map((client, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span className="text-sm font-medium text-blue-600">
                                                {client.initials || client.name.charAt(0)}
                                            </span>
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{client.name}</div>
                                            <div className="text-sm text-gray-500">{client.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                        client.status === 'filed' ? 'bg-green-100 text-green-800' :
                                        client.status === 'under_review' ? 'bg-blue-100 text-blue-800' :
                                        client.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-gray-100 text-gray-800'
                                    }`}>
                                        {client.status_label || client.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                        client.priority === 'high' ? 'bg-red-100 text-red-800' :
                                        client.priority === 'medium' ? 'bg-orange-100 text-orange-800' :
                                        'bg-blue-100 text-blue-800'
                                    }`}>
                                        {client.priority}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {formatDate(client.deadline)}
                                    {client.days_until_deadline < 30 && (
                                        <span className="ml-2 text-xs text-red-600">
                                            ({client.days_until_deadline} days)
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <span className={client.estimated_balance > 0 ? 'text-red-600' : 'text-green-600'}>
                                        {formatCurrency(Math.abs(client.estimated_balance || 0))}
                                        <span className="text-xs ml-1">
                                            {client.estimated_balance > 0 ? 'due' : 'refund'}
                                        </span>
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatRelativeTime(client.last_activity)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button className="text-teal-600 hover:text-teal-700 font-medium">
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const WorkPipelineView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Pipeline Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { stage: 'Documents Needed', count: data?.documents_needed || 0, color: 'red' },
                    { stage: 'In Progress', count: data?.in_progress || 0, color: 'yellow' },
                    { stage: 'Ready for Review', count: data?.ready_for_review || 0, color: 'blue' },
                    { stage: 'Ready to File', count: data?.ready_to_file || 0, color: 'green' }
                ].map((stage, idx) => (
                    <div key={idx} className="bg-white rounded-lg shadow p-6">
                        <div className={`text-${stage.color}-600 text-sm font-medium mb-2`}>
                            {stage.stage}
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stage.count}</div>
                        <div className="text-sm text-gray-500 mt-2">
                            {stage.count > 0 ? 'clients' : 'Clear!'}
                        </div>
                    </div>
                ))}
            </div>

            {/* Upcoming Deadlines */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Upcoming Deadlines</h3>

                <div className="space-y-4">
                    {data?.upcoming_deadlines?.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 rounded-lg flex flex-col items-center justify-center ${
                                    item.days_until < 7 ? 'bg-red-100' : 'bg-blue-100'
                                }`}>
                                    <div className={`text-xs font-medium ${
                                        item.days_until < 7 ? 'text-red-600' : 'text-blue-600'
                                    }`}>
                                        {new Date(item.deadline).toLocaleDateString('en-US', { month: 'short' })}
                                    </div>
                                    <div className={`text-xl font-bold ${
                                        item.days_until < 7 ? 'text-red-600' : 'text-blue-600'
                                    }`}>
                                        {new Date(item.deadline).getDate()}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900">{item.client_name}</div>
                                    <div className="text-sm text-gray-600">{item.return_type}</div>
                                    <div className={`text-xs mt-1 ${
                                        item.days_until < 7 ? 'text-red-600 font-medium' : 'text-gray-500'
                                    }`}>
                                        {item.days_until === 0 ? 'Due today!' :
                                         item.days_until === 1 ? 'Due tomorrow' :
                                         `${item.days_until} days remaining`}
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm">
                                    Work On This
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tasks & To-Dos */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Your Tasks</h3>

                <div className="space-y-3">
                    {data?.tasks?.map((task, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                            <input
                                type="checkbox"
                                checked={task.completed}
                                className="w-5 h-5 text-teal-600 rounded"
                            />
                            <div className="flex-1">
                                <div className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                                    {task.description}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    {task.client_name} • {task.category}
                                </div>
                            </div>
                            <div className="text-xs text-gray-500">
                                {formatDate(task.due_date)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const TeamActivityView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Team Performance */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Team Members"
                    value={data?.team_size || 0}
                    icon="👥"
                    color="blue"
                />
                <StatCard
                    title="Returns This Month"
                    value={data?.returns_this_month || 0}
                    icon="📋"
                    color="green"
                />
                <StatCard
                    title="Avg. Time to File"
                    value={`${data?.avg_days_to_file || 0} days`}
                    icon="⏱️"
                    color="purple"
                />
            </div>

            {/* Team Member List */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Team Activity</h3>

                <div className="space-y-4">
                    {data?.team_members?.map((member, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-medium text-blue-600">
                                        {member.initials}
                                    </span>
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900">{member.name}</div>
                                    <div className="text-sm text-gray-600">{member.role}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-8 text-center">
                                <div>
                                    <div className="text-2xl font-bold text-gray-900">{member.active_clients}</div>
                                    <div className="text-xs text-gray-500">Active Clients</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-gray-900">{member.returns_filed}</div>
                                    <div className="text-xs text-gray-500">Returns Filed</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-gray-900">{member.hours_logged}</div>
                                    <div className="text-xs text-gray-500">Hours Logged</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const ReportsView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue YTD"
                    value={formatCurrency(data?.revenue_ytd || 0)}
                    icon="💰"
                    color="green"
                    trend={data?.revenue_growth}
                />
                <StatCard
                    title="Avg. Fee per Return"
                    value={formatCurrency(data?.avg_fee || 0)}
                    icon="📊"
                    color="blue"
                />
                <StatCard
                    title="Client Retention"
                    value={`${data?.retention_rate || 0}%`}
                    icon="🔄"
                    color="purple"
                />
                <StatCard
                    title="Client Satisfaction"
                    value={`${data?.satisfaction_score || 0}/5.0`}
                    icon="⭐"
                    color="orange"
                />
            </div>

            {/* Charts and Analytics would go here */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Revenue Trend</h3>
                <div className="h-64 flex items-center justify-center text-gray-400">
                    Revenue chart visualization
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Returns by Type</h3>
                    <div className="h-48 flex items-center justify-center text-gray-400">
                        Pie chart visualization
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Client Acquisition</h3>
                    <div className="h-48 flex items-center justify-center text-gray-400">
                        Line chart visualization
                    </div>
                </div>
            </div>
        </div>
    );
};
