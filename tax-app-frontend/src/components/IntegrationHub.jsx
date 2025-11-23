import React, { useState, useEffect } from 'react';
import FinchConnect from './FinchConnect';

const IntegrationHub = () => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFinchConnect, setShowFinchConnect] = useState(false);

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('http://localhost:3001/api/v1/integrations/connections', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFinchConnected = () => {
    setShowFinchConnect(false);
    fetchConnections();
  };

  const syncConnection = async (connectionId) => {
    try {
      const token = localStorage.getItem('auth_token');

      const response = await fetch(`http://localhost:3001/api/v1/integrations/finch/sync/${connectionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Sync started! Job ID: ${data.jobId}`);
      }
    } catch (error) {
      console.error('Sync failed:', error);
      alert('Failed to start sync');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Integration Hub</h2>
            <p className="text-gray-600 mt-1">Connect your payroll, accounting, and financial accounts</p>
          </div>
          <button
            onClick={() => setShowFinchConnect(true)}
            className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
          >
            + Add Integration
          </button>
        </div>

        {/* Available Integrations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-teal-500 transition-colors cursor-pointer"
               onClick={() => setShowFinchConnect(true)}>
            <div className="flex items-center mb-3">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="ml-3 font-semibold text-gray-900">Finch</h3>
            </div>
            <p className="text-sm text-gray-600">Connect payroll providers like ADP, Gusto, Paychex, and more</p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 opacity-50 cursor-not-allowed">
            <div className="flex items-center mb-3">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="ml-3 font-semibold text-gray-400">QuickBooks</h3>
            </div>
            <p className="text-sm text-gray-400">Coming soon - Connect accounting data</p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 opacity-50 cursor-not-allowed">
            <div className="flex items-center mb-3">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <h3 className="ml-3 font-semibold text-gray-400">Plaid</h3>
            </div>
            <p className="text-sm text-gray-400">Coming soon - Connect bank accounts</p>
          </div>
        </div>

        {/* Active Connections */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Connections</h3>

          {connections.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No connections</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by connecting your first integration</p>
            </div>
          ) : (
            <div className="space-y-3">
              {connections.map((connection) => (
                <div key={connection.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                        <span className="text-teal-600 font-bold text-sm">{connection.provider.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="ml-4">
                        <h4 className="text-sm font-semibold text-gray-900 capitalize">{connection.provider}</h4>
                        <p className="text-xs text-gray-500">
                          {connection.metadata?.company_name || 'Connected'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        connection.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {connection.status}
                      </span>
                      <button
                        onClick={() => syncConnection(connection.id)}
                        className="px-3 py-1 text-xs font-medium text-teal-600 hover:text-teal-700 border border-teal-600 rounded-md hover:bg-teal-50"
                      >
                        Sync Now
                      </button>
                    </div>
                  </div>
                  {connection.lastSyncAt && (
                    <div className="mt-2 text-xs text-gray-500">
                      Last synced: {new Date(connection.lastSyncAt).toLocaleString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Finch Connect Modal */}
      {showFinchConnect && (
        <FinchConnect
          onClose={() => setShowFinchConnect(false)}
          onSuccess={handleFinchConnected}
        />
      )}
    </div>
  );
};

export default IntegrationHub;
