import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { StatCard } from '../shared/StatCard';

export const BusinessOwnerDashboard = () => {
    const { user, selectedEntity, switchEntity } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedView, setSelectedView] = useState('overview'); // overview, payroll, taxes, employees

    useEffect(() => {
        if (selectedEntity) {
            loadDashboard();
        }
    }, [selectedEntity, selectedYear]);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getBusinessOwnerDashboard(selectedEntity.id, selectedYear);
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading business dashboard..." />;

    return (
        <div className="space-y-6">
            {/* Header with Entity Selector */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {selectedEntity?.name || 'Business Dashboard'}
                        </h1>
                        <p className="text-gray-600 mt-1">
                            {selectedEntity?.ein && `EIN: ${selectedEntity.ein}`} • Tax Year {selectedYear}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        {/* Entity Selector */}
                        {user.entities?.length > 1 && (
                            <select
                                value={selectedEntity?.id}
                                onChange={(e) => {
                                    const entity = user.entities.find(ent => ent.id === e.target.value);
                                    switchEntity(entity);
                                }}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                            >
                                {user.entities.map(entity => (
                                    <option key={entity.id} value={entity.id}>{entity.name}</option>
                                ))}
                            </select>
                        )}

                        {/* Year Selector */}
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(Number(e.target.value))}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                            {[2024, 2023, 2022, 2021].map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* View Tabs */}
            <div className="bg-white rounded-lg shadow">
                <div className="border-b border-gray-200">
                    <nav className="flex -mb-px">
                        {[
                            { id: 'overview', label: 'Overview', icon: '📊' },
                            { id: 'payroll', label: 'Payroll', icon: '💰' },
                            { id: 'taxes', label: 'Taxes', icon: '🏛️' },
                            { id: 'employees', label: 'Employees', icon: '👥' }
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
            {selectedView === 'overview' && <OverviewView data={dashboardData} />}
            {selectedView === 'payroll' && <PayrollView data={dashboardData?.payroll} />}
            {selectedView === 'taxes' && <TaxesView data={dashboardData?.taxes} />}
            {selectedView === 'employees' && <EmployeesView data={dashboardData?.employees} />}
        </div>
    );
};

const OverviewView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={formatCurrency(data?.total_revenue || 0)}
                    icon="💵"
                    trend={data?.revenue_trend}
                    color="green"
                />
                <StatCard
                    title="Payroll Costs"
                    value={formatCurrency(data?.total_payroll || 0)}
                    icon="👥"
                    color="blue"
                    subtitle={`${data?.employee_count || 0} employees`}
                />
                <StatCard
                    title="Tax Liability"
                    value={formatCurrency(data?.tax_liability || 0)}
                    icon="🏛️"
                    color="orange"
                />
                <StatCard
                    title="Net Income"
                    value={formatCurrency(data?.net_income || 0)}
                    icon="📈"
                    trend={data?.income_trend}
                    color={data?.net_income >= 0 ? 'green' : 'red'}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Cash Flow Chart */}
                    <CashFlowWidget data={data?.cash_flow} />

                    {/* Tax Optimization for Business */}
                    <BusinessOptimizationWidget recommendations={data?.recommendations} />

                    {/* Quarterly Tax Summary */}
                    <QuarterlyTaxWidget quarters={data?.quarterly_taxes} />
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Payroll Summary */}
                    <PayrollSummaryWidget payroll={data?.payroll_summary} />

                    {/* Compliance Checklist */}
                    <ComplianceWidget compliance={data?.compliance} />

                    {/* Quick Actions */}
                    <BusinessQuickActions />
                </div>
            </div>
        </div>
    );
};

const PayrollView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Payroll Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    title="YTD Gross Payroll"
                    value={formatCurrency(data?.ytd_gross || 0)}
                    icon="💰"
                    color="blue"
                />
                <StatCard
                    title="YTD Employer Taxes"
                    value={formatCurrency(data?.ytd_employer_taxes || 0)}
                    icon="🏛️"
                    color="purple"
                />
                <StatCard
                    title="YTD Benefits"
                    value={formatCurrency(data?.ytd_benefits || 0)}
                    icon="🏥"
                    color="teal"
                />
                <StatCard
                    title="Active Employees"
                    value={data?.active_employees || 0}
                    icon="👥"
                    color="green"
                />
            </div>

            {/* Recent Pay Runs */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Pay Runs</h3>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pay Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employees</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gross Pay</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Net Pay</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {data?.recent_pay_runs?.map((run, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatDate(run.period_start)} - {formatDate(run.period_end)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatDate(run.check_date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {run.employee_count}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatCurrency(run.gross_pay)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatCurrency(run.net_pay)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                            run.status === 'paid' ? 'bg-green-100 text-green-800' :
                                            run.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {run.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payroll by Department */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Payroll by Department</h3>

                <div className="space-y-4">
                    {data?.by_department?.map((dept, idx) => {
                        const total = data.ytd_gross || 1;
                        const percentage = ((dept.amount / total) * 100).toFixed(1);
                        return (
                            <div key={idx}>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{dept.icon || '📁'}</span>
                                        <div>
                                            <div className="font-medium text-gray-900">{dept.name}</div>
                                            <div className="text-sm text-gray-500">{dept.employee_count} employees</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-semibold text-gray-900">{formatCurrency(dept.amount)}</div>
                                        <div className="text-sm text-gray-500">{percentage}%</div>
                                    </div>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 rounded-full h-2"
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

const TaxesView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Tax Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Federal Tax Liability"
                    value={formatCurrency(data?.federal_liability || 0)}
                    icon="🇺🇸"
                    color="blue"
                />
                <StatCard
                    title="State Tax Liability"
                    value={formatCurrency(data?.state_liability || 0)}
                    icon="🏛️"
                    color="purple"
                />
                <StatCard
                    title="Payroll Taxes YTD"
                    value={formatCurrency(data?.payroll_taxes_ytd || 0)}
                    icon="💼"
                    color="teal"
                />
            </div>

            {/* Tax Calendar */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">📅 Upcoming Tax Deadlines</h3>

                <div className="space-y-4">
                    {data?.upcoming_deadlines?.map((deadline, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-orange-100 rounded-lg flex flex-col items-center justify-center">
                                    <div className="text-xs text-orange-600 font-medium">
                                        {new Date(deadline.date).toLocaleDateString('en-US', { month: 'short' })}
                                    </div>
                                    <div className="text-xl font-bold text-orange-600">
                                        {new Date(deadline.date).getDate()}
                                    </div>
                                </div>
                                <div>
                                    <div className="font-semibold text-gray-900">{deadline.title}</div>
                                    <div className="text-sm text-gray-600">{deadline.description}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                {deadline.amount && (
                                    <div className="font-semibold text-gray-900">{formatCurrency(deadline.amount)}</div>
                                )}
                                <div className="text-sm text-gray-500">{deadline.days_until} days</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tax Forms */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">📄 Business Tax Forms</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                        { form: '941', name: 'Quarterly Federal Tax Return', status: 'filed', quarter: 'Q4 2024' },
                        { form: '940', name: 'Annual Federal Unemployment Tax', status: 'pending', quarter: '2024' },
                        { form: 'W-2', name: 'Employee Wage Statements', status: 'ready', quarter: '2024' },
                        { form: '1099-NEC', name: 'Contractor Payments', status: 'draft', quarter: '2024' }
                    ].map((form, idx) => (
                        <div key={idx} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">📋</span>
                                    <div className="font-semibold text-gray-900">Form {form.form}</div>
                                </div>
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                    form.status === 'filed' ? 'bg-green-100 text-green-800' :
                                    form.status === 'ready' ? 'bg-blue-100 text-blue-800' :
                                    form.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    {form.status}
                                </span>
                            </div>
                            <div className="text-sm text-gray-600 mb-1">{form.name}</div>
                            <div className="text-xs text-gray-500">{form.quarter}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const EmployeesView = ({ data }) => {
    return (
        <div className="space-y-6">
            {/* Employee Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                    title="Active Employees"
                    value={data?.active_count || 0}
                    icon="✅"
                    color="green"
                />
                <StatCard
                    title="New Hires (YTD)"
                    value={data?.new_hires_ytd || 0}
                    icon="🎉"
                    color="blue"
                />
                <StatCard
                    title="Avg. Salary"
                    value={formatCurrency(data?.avg_salary || 0)}
                    icon="💰"
                    color="purple"
                />
                <StatCard
                    title="Total Headcount"
                    value={data?.total_headcount || 0}
                    icon="👥"
                    color="teal"
                />
            </div>

            {/* Employee List */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Employee Directory</h3>
                    <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
                        + Add Employee
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Position</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hire Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">YTD Earnings</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {data?.employees?.map((employee, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 cursor-pointer">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium">{employee.initials}</span>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                                                <div className="text-sm text-gray-500">{employee.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {employee.department}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {employee.position}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatDate(employee.hire_date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatCurrency(employee.ytd_earnings)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                            employee.status === 'active' ? 'bg-green-100 text-green-800' :
                                            'bg-gray-100 text-gray-800'
                                        }`}>
                                            {employee.status}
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

// Widget Components
const CashFlowWidget = ({ data }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">💸 Cash Flow Overview</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
            Chart visualization would go here
        </div>
    </div>
);

const BusinessOptimizationWidget = ({ recommendations }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Business Tax Strategies</h3>
        {recommendations?.map((rec, idx) => (
            <div key={idx} className="mb-4 p-4 border border-gray-200 rounded-lg">
                <div className="font-semibold text-gray-900">{rec.title}</div>
                <div className="text-sm text-gray-600 mt-1">{rec.description}</div>
                <div className="text-green-600 font-medium mt-2">
                    Potential savings: {formatCurrency(rec.savings)}
                </div>
            </div>
        ))}
    </div>
);

const QuarterlyTaxWidget = ({ quarters }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Quarterly Tax Payments</h3>
        <div className="grid grid-cols-4 gap-4">
            {quarters?.map((q, idx) => (
                <div key={idx} className="text-center p-4 border border-gray-200 rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">Q{idx + 1}</div>
                    <div className="text-lg font-bold">{formatCurrency(q.amount)}</div>
                    <div className="text-xs text-gray-500 mt-1">{q.status}</div>
                </div>
            ))}
        </div>
    </div>
);

const PayrollSummaryWidget = ({ payroll }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">💼 Payroll Summary</h3>
        <div className="space-y-3">
            <div className="flex justify-between">
                <span className="text-gray-600">Next Pay Date</span>
                <span className="font-semibold">{formatDate(payroll?.next_pay_date)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-gray-600">Employees</span>
                <span className="font-semibold">{payroll?.employee_count}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-gray-600">Est. Amount</span>
                <span className="font-semibold">{formatCurrency(payroll?.estimated_amount)}</span>
            </div>
        </div>
    </div>
);

const ComplianceWidget = ({ compliance }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">✅ Compliance</h3>
        <div className="space-y-2">
            {compliance?.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                    <span className={item.complete ? 'text-green-600' : 'text-yellow-600'}>
                        {item.complete ? '✅' : '⚠️'}
                    </span>
                    <span className="text-sm text-gray-700">{item.name}</span>
                </div>
            ))}
        </div>
    </div>
);

const BusinessQuickActions = () => (
    <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">⚡ Quick Actions</h3>
        <div className="space-y-2">
            <button className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-sm">
                Run Payroll
            </button>
            <button className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                View Reports
            </button>
            <button className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
                Add Employee
            </button>
        </div>
    </div>
);
