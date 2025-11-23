import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';

export const TaxpayerDashboardEnhanced = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [dashboardData, setDashboardData] = useState(null);
    const [showModal, setShowModal] = useState(null);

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
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <Header user={user} onOpenModal={setShowModal} />

            {/* Tab Navigation */}
            <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-6">
                {activeTab === 'dashboard' && <DashboardTab data={dashboardData} onOpenModal={setShowModal} />}
                {activeTab === 'connections' && <ConnectionsTab />}
                {activeTab === 'documents' && <DocumentsTab />}
                {activeTab === 'dependents' && <DependentsTab />}
                {activeTab === 'identity' && <IdentityTab />}
                {activeTab === 'messages' && <MessagesTab />}
                {activeTab === 'subscription' && <SubscriptionTab />}
                {activeTab === 'settings' && <SettingsTab />}
            </main>

            {/* Modals */}
            {showModal === 'subscription' && <SubscriptionModal onClose={() => setShowModal(null)} />}
            {showModal === 'message-preparer' && <MessagePreparerModal onClose={() => setShowModal(null)} />}
            {showModal === 'upload' && <UploadModal onClose={() => setShowModal(null)} />}
        </div>
    );
};

const Header = ({ user, onOpenModal }) => {
    return (
        <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                        <div>
                            <h1 className="text-2xl font-bold text-white">Tax Dashboard</h1>
                            <p className="text-sm text-blue-100">{user.name || 'Michael & Sarah Anderson'}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => onOpenModal('subscription')}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 font-semibold flex items-center space-x-2"
                        >
                            <span>⭐</span>
                            <span>Upgrade Plan</span>
                        </button>
                        <button
                            onClick={() => onOpenModal('message-preparer')}
                            className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 font-semibold flex items-center space-x-2"
                        >
                            <span>💬</span>
                            <span>Message Preparer</span>
                        </button>
                        <div className="flex items-center space-x-2 bg-white bg-opacity-20 rounded-lg px-3 py-2">
                            <span className="text-white text-sm">👤 {user.firstName || 'Michael Anderson'}</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

const TabNavigation = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'dashboard', label: '📊 Dashboard', badge: null },
        { id: 'connections', label: '🔗 Connections', badge: null },
        { id: 'documents', label: '📄 Documents', badge: null },
        { id: 'dependents', label: '👨‍👩‍👧‍👦 Family & Dependents', badge: null },
        { id: 'identity', label: '🆔 Identity Verification', badge: null },
        { id: 'messages', label: '💬 Messages', badge: 3 },
        { id: 'subscription', label: '💳 Subscription', badge: null },
        { id: 'settings', label: '⚙️ Settings', badge: null },
    ];

    return (
        <nav className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex space-x-1 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`relative px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                                activeTab === tab.id
                                    ? 'border-b-3 border-blue-600 text-blue-600'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {tab.label}
                            {tab.badge && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                    {tab.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>
        </nav>
    );
};

const DashboardTab = ({ data, onOpenModal }) => {
    return (
        <div className="space-y-6 animate-fadeIn">
            {/* Filing Status Banner */}
            <FilingStatusBanner data={data} />

            {/* Processing Timeline */}
            <ProcessingTimeline stages={data?.timeline} />

            {/* Stats Grid */}
            <StatsGrid stats={data?.stats} />

            {/* AI Optimization Recommendations */}
            <OptimizationRecommendations recommendations={data?.recommendations} onOpenModal={onOpenModal} />

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - 2/3 */}
                <div className="lg:col-span-2 space-y-6">
                    <IncomeSourcesWidget sources={data?.income_sources} />
                    <DeductionsWidget deductions={data?.deductions} />
                    <DocumentChecklistWidget documents={data?.documents} />
                </div>

                {/* Right Column - 1/3 */}
                <div className="space-y-6">
                    <TaxProContactWidget professional={data?.assigned_professional} />
                    <UpcomingDeadlinesWidget deadlines={data?.deadlines} />
                    <QuickActionsWidget onOpenModal={onOpenModal} />
                </div>
            </div>
        </div>
    );
};

const FilingStatusBanner = ({ data }) => {
    const progress = data?.progress || 78;
    const status = data?.status || 'In Review by Preparer';
    const currentStage = data?.current_stage || 'Professional Review';
    const preparer = data?.preparer || 'Jennifer Martinez';
    const expectedDate = data?.expected_completion || 'December 20, 2024';

    return (
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <h2 className="text-3xl font-bold">2024 Tax Return Status</h2>
                    <p className="mt-2 text-lg">
                        Filing Status: Married Filing Jointly • Status: <span className="font-semibold">{status}</span>
                    </p>
                    <div className="mt-4 bg-white bg-opacity-20 rounded-lg p-4">
                        <div className="flex items-center space-x-3 mb-2">
                            <span className="text-2xl">⏱️</span>
                            <div>
                                <div className="font-semibold">Current Stage: {currentStage}</div>
                                <div className="text-sm opacity-90">Your preparer {preparer} is reviewing your return</div>
                            </div>
                        </div>
                        <div className="text-sm opacity-90 mt-2">Expected completion: {expectedDate} (3 days)</div>
                    </div>
                </div>
                <div className="text-right ml-6">
                    <div className="text-sm opacity-90">Overall Progress</div>
                    <div className="text-5xl font-bold">{progress}%</div>
                    <div className="w-32 bg-white bg-opacity-30 rounded-full h-3 mt-2">
                        <div className="bg-yellow-300 h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ProcessingTimeline = ({ stages }) => {
    const defaultStages = [
        { title: 'Documents Received', status: 'completed', date: 'Dec 10, 2024', description: 'All required documents uploaded and verified' },
        { title: 'Documents Processed', status: 'completed', date: 'Dec 12, 2024', description: 'All forms digitized and data extracted' },
        { title: 'Preparer Review', status: 'current', date: 'Dec 20, 2024', description: 'Jennifer Martinez is reviewing your return for accuracy and optimization' },
        { title: 'Client Approval', status: 'pending', date: 'Pending', description: 'Review and approve final return' },
        { title: 'E-Filed to IRS', status: 'pending', date: 'Dec 22, 2024', description: 'Return submitted electronically to IRS' },
        { title: 'IRS Acknowledgment', status: 'pending', date: 'Dec 24, 2024', description: 'IRS confirms receipt (typically 24-48 hours)' },
        { title: 'Refund Issued', status: 'pending', date: 'Jan 15, 2025', description: 'IRS processes and issues refund (10-21 days)' },
    ];

    const timelineStages = stages || defaultStages;

    const getStatusIcon = (status) => {
        if (status === 'completed') return { icon: '✓', color: 'green', pulse: false };
        if (status === 'current') return { icon: '⏳', color: 'blue', pulse: true };
        return { icon: '○', color: 'gray', pulse: false };
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">📋 Processing Timeline</h3>
            <div className="space-y-4">
                {timelineStages.map((stage, idx) => {
                    const statusIcon = getStatusIcon(stage.status);
                    const isCompleted = stage.status === 'completed';
                    const isCurrent = stage.status === 'current';
                    const isPending = stage.status === 'pending';

                    return (
                        <div key={idx} className={`flex items-start space-x-4 ${isPending ? 'opacity-50' : ''}`}>
                            <div className={`flex-shrink-0 w-10 h-10 bg-${statusIcon.color}-100 rounded-full flex items-center justify-center ${statusIcon.pulse ? 'animate-pulse' : ''}`}>
                                <span className={`text-${statusIcon.color}-600 text-xl`}>{statusIcon.icon}</span>
                            </div>
                            <div className="flex-1">
                                <div className="font-semibold">{stage.title}{isCurrent ? ' (Current Stage)' : ''}</div>
                                <div className="text-sm text-gray-600">{stage.description}</div>
                                <div className={`text-xs mt-1 ${
                                    isCompleted ? 'text-gray-500' :
                                    isCurrent ? 'text-blue-600 font-semibold' :
                                    'text-gray-500'
                                }`}>
                                    {isCompleted ? `Completed: ${stage.date}` :
                                     isCurrent ? `In Progress - Expected: ${stage.date}` :
                                     `Estimated: ${stage.date}`}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const StatsGrid = ({ stats }) => {
    const defaultStats = [
        { label: 'Total Income', value: '$125,450', change: '↑ 8% from 2023', color: 'gray' },
        { label: 'Tax Withheld', value: '$24,680', sublabel: 'Federal & State', color: 'gray' },
        { label: 'Estimated Refund', value: '$2,340', sublabel: 'Projected', color: 'green' },
        { label: 'Potential Savings', value: '$5,240', sublabel: 'Via optimization', color: 'blue' },
    ];

    const statsData = stats || defaultStats;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {statsData.map((stat, idx) => (
                <div key={idx} className="bg-white rounded-lg shadow p-6">
                    <div className="text-sm text-gray-600">{stat.label}</div>
                    <div className={`text-3xl font-bold mt-2 ${stat.color === 'green' ? 'text-green-600' : stat.color === 'blue' ? 'text-blue-600' : 'text-gray-900'}`}>
                        {stat.value}
                    </div>
                    <div className={`text-sm mt-1 ${stat.change?.includes('↑') ? 'text-green-600' : 'text-gray-500'}`}>
                        {stat.change || stat.sublabel}
                    </div>
                </div>
            ))}
        </div>
    );
};

const OptimizationRecommendations = ({ recommendations, onOpenModal }) => {
    const defaultRecommendations = [
        {
            title: 'Maximize 401(k) Contributions',
            priority: 'high',
            icon: '💰',
            description: 'You\'re currently contributing $15,000 annually. Increase to the 2024 limit of $23,000 to maximize tax savings.',
            savings: '$2,400/year',
            impact: { contribution: '$8,000/year', taxSavings: '$2,400/year', taxRate: '30% bracket', difficulty: 'Easy' },
            actionSteps: [
                'Log into your employer\'s payroll portal',
                'Update 401(k) contribution to 12% of gross pay',
                'Confirm changes take effect next pay period'
            ]
        },
        {
            title: 'Claim Home Office Deduction',
            priority: 'medium',
            icon: '🏠',
            description: 'Based on your remote work pattern (3 days/week), you qualify for home office deduction.',
            savings: '$720/year',
            calculation: {
                homeOfficeSpace: '200 sq ft',
                totalHomeSpace: '2,000 sq ft',
                percentageUsed: '10%',
                annualRentMortgage: '$24,000',
                deductibleAmount: '$2,400'
            },
            requiredDocs: [
                'Home office photo/measurements',
                'Utility bills (last 12 months)',
                'Rent/mortgage statements',
                'Employer remote work policy'
            ]
        },
        {
            title: 'Education Credits for Dependent',
            priority: 'high',
            icon: '🎓',
            description: 'Your daughter Emma qualifies for American Opportunity Tax Credit.',
            savings: '$2,500',
            details: {
                tuition: '$12,000/year',
                credit: 'Up to $2,500',
                refundable: '40% refundable ($1,000)'
            }
        }
    ];

    const recs = recommendations || defaultRecommendations;

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold mb-4">💡 AI-Powered Tax Optimization Recommendations</h3>
            <div className="space-y-4">
                {recs.map((rec, idx) => (
                    <OptimizationCard key={idx} recommendation={rec} onOpenModal={onOpenModal} />
                ))}
            </div>
        </div>
    );
};

const OptimizationCard = ({ recommendation, onOpenModal }) => {
    const [expanded, setExpanded] = useState(false);
    const borderColor = recommendation.priority === 'high' ? 'green' : recommendation.priority === 'medium' ? 'blue' : 'purple';
    const bgColor = recommendation.priority === 'high' ? 'green' : recommendation.priority === 'medium' ? 'blue' : 'purple';

    return (
        <div className={`p-5 border-l-4 border-${borderColor}-500 bg-${bgColor}-50 rounded-lg`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                        <span className="text-2xl">{recommendation.icon}</span>
                        <div className="font-bold text-lg">{recommendation.title}</div>
                        <span className={`px-2 py-1 bg-${bgColor}-600 text-white text-xs rounded-full font-semibold`}>
                            {recommendation.priority === 'high' ? 'High Priority' : recommendation.priority === 'medium' ? 'Medium Priority' : 'High Impact'}
                        </span>
                    </div>
                    <div className="text-gray-700 mb-2">{recommendation.description}</div>

                    {expanded && recommendation.impact && (
                        <div className="bg-white rounded p-3 mb-3">
                            <div className="text-sm font-semibold mb-2">Impact Analysis:</div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <div className="text-gray-600">Additional Contribution</div>
                                    <div className="font-bold">{recommendation.impact.contribution}</div>
                                </div>
                                <div>
                                    <div className="text-gray-600">Tax Savings</div>
                                    <div className="font-bold text-green-600">{recommendation.impact.taxSavings}</div>
                                </div>
                                <div>
                                    <div className="text-gray-600">Effective Tax Rate</div>
                                    <div className="font-bold">{recommendation.impact.taxRate}</div>
                                </div>
                                <div>
                                    <div className="text-gray-600">Implementation</div>
                                    <div className="font-bold text-blue-600">{recommendation.impact.difficulty}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {expanded && recommendation.actionSteps && (
                        <div className="text-sm text-gray-600 mb-3">
                            <span className="font-semibold">Action Steps:</span>
                            <ol className="list-decimal ml-5 mt-2 space-y-1">
                                {recommendation.actionSteps.map((step, idx) => (
                                    <li key={idx}>{step}</li>
                                ))}
                            </ol>
                        </div>
                    )}

                    {expanded && recommendation.requiredDocs && (
                        <div className="text-sm text-gray-600 mb-3">
                            <span className="font-semibold">Required Documents:</span>
                            <ul className="list-disc ml-5 mt-2 space-y-1">
                                {recommendation.requiredDocs.map((doc, idx) => (
                                    <li key={idx}>{doc}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className={`text-2xl font-bold text-${bgColor}-600 mb-2`}>Save {recommendation.savings}</div>
                </div>
            </div>
            <div className="flex space-x-3 mt-3">
                <button className={`px-4 py-2 bg-${bgColor}-600 text-white rounded hover:bg-${bgColor}-700 font-semibold`}>
                    Apply Recommendation
                </button>
                <button
                    onClick={() => setExpanded(!expanded)}
                    className={`px-4 py-2 bg-${bgColor}-100 text-${bgColor}-700 rounded hover:bg-${bgColor}-200`}
                >
                    {expanded ? 'Show Less' : 'Learn More'}
                </button>
                <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200">
                    Dismiss
                </button>
            </div>
        </div>
    );
};

// Placeholder components for other tabs (to be implemented)
const ConnectionsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">🔗 Connections</h3><p className="mt-4 text-gray-600">Connect your financial accounts to automatically import tax documents.</p></div>;
const DocumentsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">📄 Documents</h3><p className="mt-4 text-gray-600">Manage and upload your tax documents here.</p></div>;
const DependentsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">👨‍👩‍👧‍👦 Family & Dependents</h3><p className="mt-4 text-gray-600">Manage family members and dependents.</p></div>;
const IdentityTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">🆔 Identity Verification</h3><p className="mt-4 text-gray-600">Verify your identity for secure tax filing.</p></div>;
const MessagesTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">💬 Messages</h3><p className="mt-4 text-gray-600">Communicate with your tax preparer.</p></div>;
const SubscriptionTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">💳 Subscription</h3><p className="mt-4 text-gray-600">Manage your subscription and billing.</p></div>;
const SettingsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">⚙️ Settings</h3><p className="mt-4 text-gray-600">Update your account settings and preferences.</p></div>;

// Widget components
const IncomeSourcesWidget = ({ sources }) => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-lg font-bold mb-4">💼 Income Sources</h3><p className="text-gray-600">Income breakdown coming soon...</p></div>;
const DeductionsWidget = ({ deductions }) => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-lg font-bold mb-4">📉 Deductions & Credits</h3><p className="text-gray-600">Deductions summary coming soon...</p></div>;
const DocumentChecklistWidget = ({ documents }) => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-lg font-bold mb-4">📁 Document Checklist</h3><p className="text-gray-600">Document status coming soon...</p></div>;

const TaxProContactWidget = ({ professional }) => {
    const pro = professional || { name: 'Jennifer Martinez', title: 'CPA, EA', initials: 'JM' };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold mb-4">👤 Your Tax Professional</h3>
            <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-bold text-blue-600">{pro.initials}</span>
                </div>
                <div>
                    <div className="font-semibold">{pro.name}</div>
                    <div className="text-sm text-gray-600">{pro.title}</div>
                </div>
            </div>
            <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                    Send Message
                </button>
                <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium">
                    Schedule Call
                </button>
            </div>
        </div>
    );
};

const UpcomingDeadlinesWidget = ({ deadlines }) => {
    const defaultDeadlines = [
        { title: 'Q4 Estimated Tax', date: '2025-01-15', icon: '📅' },
        { title: 'Tax Return Deadline', date: '2025-04-15', icon: '⏰' },
    ];

    const items = deadlines || defaultDeadlines;

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold mb-4">📅 Upcoming Deadlines</h3>
            <div className="space-y-3">
                {items.map((deadline, idx) => (
                    <div key={idx} className="flex items-center space-x-3 pb-3 border-b border-gray-100 last:border-0">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-xl">{deadline.icon}</span>
                        </div>
                        <div className="flex-1">
                            <div className="font-medium">{deadline.title}</div>
                            <div className="text-sm text-gray-600">{formatDate(deadline.date)}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const QuickActionsWidget = ({ onOpenModal }) => {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold mb-4">⚡ Quick Actions</h3>
            <div className="space-y-2">
                <button
                    onClick={() => onOpenModal('upload')}
                    className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center space-x-3"
                >
                    <span className="text-2xl">📤</span>
                    <div>
                        <div className="font-medium">Upload Document</div>
                        <div className="text-xs text-gray-500">W-2, 1099, receipts</div>
                    </div>
                </button>
                <button className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center space-x-3">
                    <span className="text-2xl">📊</span>
                    <div>
                        <div className="font-medium">View Tax Forms</div>
                        <div className="text-xs text-gray-500">Draft and final returns</div>
                    </div>
                </button>
                <button
                    onClick={() => onOpenModal('message-preparer')}
                    className="w-full px-4 py-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center space-x-3"
                >
                    <span className="text-2xl">💬</span>
                    <div>
                        <div className="font-medium">Ask a Question</div>
                        <div className="text-xs text-gray-500">Get tax advice</div>
                    </div>
                </button>
            </div>
        </div>
    );
};

// Modal components
const SubscriptionModal = ({ onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4">⭐ Upgrade Your Plan</h3>
            <p className="text-gray-600 mb-4">Choose a plan that works best for you.</p>
            <div className="flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Close
                </button>
            </div>
        </div>
    </div>
);

const MessagePreparerModal = ({ onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4">💬 Message Your Tax Preparer</h3>
            <textarea className="w-full border border-gray-300 rounded-lg p-3 mb-4" rows="6" placeholder="Type your message here..."></textarea>
            <div className="flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancel
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Send Message
                </button>
            </div>
        </div>
    </div>
);

const UploadModal = ({ onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4">📤 Upload Documents</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
                <p className="text-gray-600">Drag and drop files here, or click to select</p>
            </div>
            <div className="flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    Cancel
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Upload
                </button>
            </div>
        </div>
    </div>
);
