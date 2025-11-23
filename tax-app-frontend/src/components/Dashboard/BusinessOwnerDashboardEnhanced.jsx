import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { dashboardService } from '../../services/dashboard';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { LoadingSpinner } from '../shared/LoadingSpinner';

export const BusinessOwnerDashboardEnhanced = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [loading, setLoading] = useState(true);
    const [selectedBusiness, setSelectedBusiness] = useState('tech-solutions');
    const [dashboardData, setDashboardData] = useState(null);
    const [showModal, setShowModal] = useState(null);
    const [simulationResult, setSimulationResult] = useState(null);

    useEffect(() => {
        loadDashboard();
    }, [selectedBusiness]);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getBusinessOwnerDashboard(selectedBusiness);
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading your business dashboard..." />;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <Header
                user={user}
                selectedBusiness={selectedBusiness}
                onBusinessChange={setSelectedBusiness}
                onOpenModal={setShowModal}
            />

            {/* Tab Navigation */}
            <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-8">
                {activeTab === 'dashboard' && <DashboardTab data={dashboardData} onOpenModal={setShowModal} onRunSimulation={setSimulationResult} />}
                {activeTab === 'profile' && <ProfileTab />}
                {activeTab === 'financial' && <FinancialTab />}
                {activeTab === 'payroll' && <PayrollTab />}
                {activeTab === 'simulations' && <SimulationsTab />}
                {activeTab === 'compliance' && <ComplianceTab />}
                {activeTab === 'documents' && <DocumentsTab />}
                {activeTab === 'messages' && <MessagesTab />}
                {activeTab === 'subscription' && <SubscriptionTab />}
                {activeTab === 'settings' && <SettingsTab />}
            </main>

            {/* Modals */}
            {showModal === 'message' && <MessageModal onClose={() => setShowModal(null)} />}
            {showModal === 'simulation' && <SimulationModal result={simulationResult} onClose={() => setShowModal(null)} />}
        </div>
    );
};

const Header = ({ user, selectedBusiness, onBusinessChange, onOpenModal }) => {
    const businesses = [
        { id: 'tech-solutions', name: 'Tech Solutions LLC', ein: '12-3456789', type: 'S-Corporation' },
        { id: 'consulting-co', name: 'Consulting Co.', ein: '98-7654321', type: 'LLC' },
    ];

    const currentBusiness = businesses.find(b => b.id === selectedBusiness) || businesses[0];

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-4">
                        <div className="text-3xl text-indigo-600">🏢</div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">{currentBusiness.name}</h1>
                            <p className="text-sm text-gray-500">EIN: {currentBusiness.ein} | {currentBusiness.type}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        {/* Entity Switcher */}
                        <select
                            value={selectedBusiness}
                            onChange={(e) => onBusinessChange(e.target.value)}
                            className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            {businesses.map(business => (
                                <option key={business.id} value={business.id}>{business.name}</option>
                            ))}
                            <option value="add-new">+ Add Business</option>
                        </select>

                        {/* Personal Dashboard Link */}
                        <button className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700">
                            <span>👤</span>
                            <span>Personal Tax Dashboard</span>
                        </button>

                        {/* Notification Bell */}
                        <button className="relative p-2 text-gray-600 hover:text-gray-900">
                            <span className="text-xl">🔔</span>
                            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
                        </button>

                        {/* User Profile */}
                        <div className="flex items-center space-x-2">
                            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                                {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{user.name || 'John Smith'}</p>
                                <p className="text-xs text-gray-500">Business Owner</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

const TabNavigation = ({ activeTab, onTabChange }) => {
    const tabs = [
        { id: 'dashboard', label: '📊 Dashboard', icon: 'chart-line' },
        { id: 'profile', label: '🏢 Business Profile', icon: 'building' },
        { id: 'financial', label: '📈 Financial', icon: 'chart-bar' },
        { id: 'payroll', label: '👥 Payroll', icon: 'users' },
        { id: 'simulations', label: '🧪 Tax Simulations', icon: 'flask' },
        { id: 'compliance', label: '✅ Compliance', icon: 'clipboard-check' },
        { id: 'documents', label: '📁 Documents', icon: 'folder' },
        { id: 'messages', label: '💬 Messages', icon: 'comments', badge: 2 },
        { id: 'subscription', label: '💳 Subscription', icon: 'credit-card' },
        { id: 'settings', label: '⚙️ Settings', icon: 'cog' },
    ];

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex space-x-1 overflow-x-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={`relative px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                                activeTab === tab.id
                                    ? 'border-b-2 border-indigo-600 text-indigo-600'
                                    : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            {tab.label}
                            {tab.badge && (
                                <span className="ml-1 px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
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

const DashboardTab = ({ data, onOpenModal, onRunSimulation }) => {
    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Status Banner */}
            <StatusBanner />

            {/* Key Metrics Grid */}
            <MetricsGrid stats={data?.stats} />

            {/* AI Recommendations */}
            <AIRecommendations recommendations={data?.recommendations} onRunSimulation={onRunSimulation} />

            {/* Quick Actions */}
            <QuickActionsGrid onOpenModal={onOpenModal} />
        </div>
    );
};

const StatusBanner = () => {
    return (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="bg-white bg-opacity-20 p-3 rounded-full">
                        <span className="text-3xl">📊</span>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">2024 Tax Year - In Progress</h2>
                        <p className="text-blue-100 mt-1">Quarterly filing Q4 due: January 15, 2025</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-blue-100">Last Updated</p>
                    <p className="text-lg font-semibold">Dec 15, 2024</p>
                </div>
            </div>
        </div>
    );
};

const MetricsGrid = ({ stats }) => {
    const defaultStats = [
        { label: 'Annual Revenue', value: '$845,250', icon: '💰', trend: '↑ 23% vs last year', color: 'green' },
        { label: 'Net Profit', value: '$186,355', icon: '📊', sublabel: '22% margin', color: 'blue' },
        { label: 'Employees', value: '12', icon: '👥', trend: '↑ 3 added this year', color: 'purple' },
        { label: 'Tax Liability', value: '$42,180', icon: '📄', sublabel: 'Estimated for 2024', color: 'orange' },
    ];

    const metricsData = stats || defaultStats;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metricsData.map((stat, idx) => (
                <div key={idx} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow transform hover:-translate-y-1 duration-200">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-500">{stat.label}</h3>
                        <span className="text-2xl">{stat.icon}</span>
                    </div>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    <p className={`text-sm mt-2 ${stat.trend?.includes('↑') ? 'text-green-600' : 'text-gray-600'}`}>
                        {stat.trend || stat.sublabel}
                    </p>
                </div>
            ))}
        </div>
    );
};

const AIRecommendations = ({ recommendations, onRunSimulation }) => {
    const defaultRecs = [
        {
            type: 'growth',
            icon: '🚀',
            title: 'Growth Opportunity: Hire 2 Sales Reps',
            description: 'Based on your current $70K/customer acquisition, adding 2 sales reps could generate $420K additional revenue',
            impact: '+$52K Profit',
            bgColor: 'from-green-50 to-emerald-50',
            borderColor: 'border-green-500',
            badgeColor: 'bg-green-600',
            details: { impact: 'High', difficulty: 'Medium' }
        },
        {
            type: 'profitability',
            icon: '📈',
            title: 'Profitability: Your margin is 15% below industry average',
            description: 'Tech services companies average 37% profit margin. Consider reducing COGS by 3% and optimizing labor costs',
            impact: '+$25K/year',
            bgColor: 'from-blue-50 to-indigo-50',
            borderColor: 'border-blue-500',
            badgeColor: 'bg-blue-600',
            metrics: { current: '22%', industry: '37%', potential: '31%' }
        },
        {
            type: 'entity',
            icon: '🏢',
            title: 'Tax Strategy: Consider C-Corp Election for 2025',
            description: 'Based on your profit level ($186K), C-Corp could save $8,400 annually vs S-Corp due to QBI phase-out',
            impact: '$8.4K Savings',
            bgColor: 'from-purple-50 to-pink-50',
            borderColor: 'border-purple-500',
            badgeColor: 'bg-purple-600',
            cta: 'Compare Entities'
        },
        {
            type: 'compliance',
            icon: '⚠️',
            title: 'Compliance: BOI Filing Due January 1, 2025',
            description: 'Beneficial Ownership Information reporting required by FinCEN. Penalty: $500/day if late',
            impact: 'URGENT',
            bgColor: 'from-red-50 to-orange-50',
            borderColor: 'border-red-500',
            badgeColor: 'bg-red-600',
            urgent: true
        },
        {
            type: 'equipment',
            icon: '💻',
            title: 'Equipment Purchase: Buy before Dec 31 for Section 179 deduction',
            description: 'Planning to buy $15K in equipment? Immediate deduction saves $3,300 vs 5-year depreciation',
            impact: '$3.3K Savings',
            bgColor: 'from-yellow-50 to-amber-50',
            borderColor: 'border-yellow-500',
            badgeColor: 'bg-yellow-600',
            deadline: 'Dec 31, 2024'
        }
    ];

    const recs = recommendations || defaultRecs;

    return (
        <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 flex items-center">
                        <span className="mr-2">🤖</span>
                        AI-Powered Recommendations
                    </h2>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                        $87,500 Potential Savings
                    </span>
                </div>
            </div>
            <div className="p-6 space-y-4">
                {recs.map((rec, idx) => (
                    <RecommendationCard key={idx} recommendation={rec} onRunSimulation={onRunSimulation} />
                ))}
            </div>
        </div>
    );
};

const RecommendationCard = ({ recommendation, onRunSimulation }) => {
    return (
        <div className={`bg-gradient-to-r ${recommendation.bgColor} rounded-lg p-4 border-l-4 ${recommendation.borderColor}`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3">
                    <span className="text-xl mt-1">{recommendation.icon}</span>
                    <div>
                        <h3 className="font-semibold text-gray-900">{recommendation.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{recommendation.description}</p>
                    </div>
                </div>
                <span className={`px-3 py-1 ${recommendation.badgeColor} text-white rounded-full text-xs font-medium whitespace-nowrap`}>
                    {recommendation.impact}
                </span>
            </div>

            {recommendation.metrics && (
                <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                    <div className="bg-white rounded p-2">
                        <p className="text-gray-500">Current Margin</p>
                        <p className="font-bold text-gray-900">{recommendation.metrics.current}</p>
                    </div>
                    <div className="bg-white rounded p-2">
                        <p className="text-gray-500">Industry Avg</p>
                        <p className="font-bold text-gray-900">{recommendation.metrics.industry}</p>
                    </div>
                    <div className="bg-white rounded p-2">
                        <p className="text-gray-500">Potential</p>
                        <p className="font-bold text-green-600">{recommendation.metrics.potential}</p>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between text-sm mt-3">
                {recommendation.details && (
                    <>
                        <span className="text-gray-600">Impact: <span className="font-medium text-gray-900">{recommendation.details.impact}</span></span>
                        <span className="text-gray-600">Difficulty: <span className="font-medium text-gray-900">{recommendation.details.difficulty}</span></span>
                    </>
                )}
                {recommendation.deadline && (
                    <span className="text-gray-600">Deadline: <span className="font-medium text-red-600">{recommendation.deadline}</span></span>
                )}
                {recommendation.urgent && (
                    <button className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                        <span className="mr-2">📄</span>Complete BOI Filing Now
                    </button>
                )}
                {!recommendation.urgent && (
                    <button
                        onClick={() => onRunSimulation(recommendation.type)}
                        className="text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                        {recommendation.cta || 'Run Simulation'} →
                    </button>
                )}
            </div>
        </div>
    );
};

const QuickActionsGrid = ({ onOpenModal }) => {
    const actions = [
        { icon: '💬', title: 'Message Tax Preparer', description: 'Ask questions or send documents' },
        { icon: '🧮', title: 'Run Tax Simulation', description: 'Compare entity structures' },
        { icon: '📤', title: 'Upload Documents', description: 'Financial statements, receipts' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {actions.map((action, idx) => (
                <button
                    key={idx}
                    onClick={() => onOpenModal('message')}
                    className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition text-left"
                >
                    <div className="flex items-center space-x-3 mb-3">
                        <div className="bg-indigo-100 p-3 rounded-full">
                            <span className="text-indigo-600 text-xl">{action.icon}</span>
                        </div>
                        <h3 className="font-semibold text-gray-900">{action.title}</h3>
                    </div>
                    <p className="text-sm text-gray-600">{action.description}</p>
                </button>
            ))}
        </div>
    );
};

// Placeholder components for other tabs
const ProfileTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">🏢 Business Profile</h3><p className="mt-4 text-gray-600">Manage your business information and settings.</p></div>;
const FinancialTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">📈 Financial</h3><p className="mt-4 text-gray-600">View profit & loss, balance sheet, and cash flow.</p></div>;
const PayrollTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">👥 Payroll</h3><p className="mt-4 text-gray-600">Manage employees and payroll tax filings.</p></div>;
const SimulationsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">🧪 Tax Simulations</h3><p className="mt-4 text-gray-600">Run entity comparisons and tax scenarios.</p></div>;
const ComplianceTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">✅ Compliance</h3><p className="mt-4 text-gray-600">Track deadlines and regulatory requirements.</p></div>;
const DocumentsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">📁 Documents</h3><p className="mt-4 text-gray-600">Upload and manage business documents.</p></div>;
const MessagesTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">💬 Messages</h3><p className="mt-4 text-gray-600">Communicate with your tax professional.</p></div>;
const SubscriptionTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">💳 Subscription</h3><p className="mt-4 text-gray-600">Manage subscription and billing.</p></div>;
const SettingsTab = () => <div className="bg-white rounded-lg shadow p-6"><h3 className="text-xl font-bold">⚙️ Settings</h3><p className="mt-4 text-gray-600">Update business settings and preferences.</p></div>;

// Modal components
const MessageModal = ({ onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4">💬 Message Tax Preparer</h3>
            <textarea className="w-full border border-gray-300 rounded-lg p-3 mb-4" rows="6" placeholder="Type your message here..."></textarea>
            <div className="flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Send Message</button>
            </div>
        </div>
    </div>
);

const SimulationModal = ({ result, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-2xl font-bold mb-4">🧪 Simulation Results</h3>
            <p className="text-gray-600 mb-4">Simulation results will appear here...</p>
            <div className="flex justify-end">
                <button onClick={onClose} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Close</button>
            </div>
        </div>
    </div>
);
