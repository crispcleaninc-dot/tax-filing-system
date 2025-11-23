import { dashboardAPI } from '../utils/api';

export const dashboardService = {
    // ==========================================
    // TAXPAYER DASHBOARD
    // ==========================================
    getTaxpayerDashboard: async (taxpayerId, taxYear) => {
        return await dashboardAPI.getTaxpayerDashboard(taxpayerId, taxYear);
    },

    // ==========================================
    // BUSINESS OWNER DASHBOARD
    // ==========================================
    getBusinessDashboard: async (businessId, taxYear) => {
        return await dashboardAPI.getBusinessDashboard(businessId, taxYear);
    },

    // ==========================================
    // TAX PROFESSIONAL DASHBOARD
    // ==========================================
    getTaxProDashboard: async () => {
        return await dashboardAPI.getTaxProDashboard();
    },

    getClientDetails: async (clientId) => {
        const response = await api.get(`/dashboard/tax-professional/clients/${clientId}`);
        return response.data;
    },

    updateClientStatus: async (clientId, status) => {
        const response = await api.patch(`/dashboard/tax-professional/clients/${clientId}/status`, {
            status
        });
        return response.data;
    },

    assignTask: async (taskData) => {
        const response = await api.post('/dashboard/tax-professional/tasks', taskData);
        return response.data;
    },

    // ==========================================
    // ADMIN DASHBOARD
    // ==========================================
    getAdminDashboard: async () => {
        return await dashboardAPI.getAdminDashboard();
    },

    getSystemHealth: async () => {
        const response = await api.get('/dashboard/admin/health');
        return response.data;
    },

    getUserManagement: async (filters) => {
        const response = await api.get('/dashboard/admin/users', { params: filters });
        return response.data;
    },

    updateUserStatus: async (userId, status) => {
        const response = await api.patch(`/dashboard/admin/users/${userId}/status`, { status });
        return response.data;
    },

    getIntegrationHealth: async () => {
        const response = await api.get('/dashboard/admin/integrations/health');
        return response.data;
    },

    getBillingMetrics: async () => {
        const response = await api.get('/dashboard/admin/billing');
        return response.data;
    },

    updateFeatureFlag: async (flagId, enabled) => {
        const response = await api.patch(`/dashboard/admin/feature-flags/${flagId}`, { enabled });
        return response.data;
    },

    // ==========================================
    // TAX SOFTWARE INTEGRATION
    // ==========================================
    getTaxSoftwareIntegrations: async () => {
        const response = await api.get('/dashboard/integrations/tax-software');
        return response.data;
    },

    connectTaxSoftware: async (softwareName, credentials) => {
        const response = await api.post('/dashboard/integrations/tax-software/connect', {
            software: softwareName,
            credentials
        });
        return response.data;
    },

    syncDataToTaxSoftware: async (clientId, options) => {
        const response = await api.post('/dashboard/integrations/tax-software/sync', {
            client_id: clientId,
            sync_options: options
        });
        return response.data;
    },

    getSyncStatus: async (clientId) => {
        const response = await api.get(`/dashboard/integrations/tax-software/sync-status/${clientId}`);
        return response.data;
    },

    // ==========================================
    // TAXPAYER SIMULATIONS
    // ==========================================
    runTaxpayerSimulation: async (simulationType, inputs) => {
        const response = await api.post('/dashboard/taxpayer/simulations', {
            simulation_type: simulationType,
            inputs
        });
        return response.data;
    },

    saveSimulationScenario: async (simulationData) => {
        const response = await api.post('/dashboard/simulations/save', simulationData);
        return response.data;
    },

    getSimulationHistory: async (userId) => {
        const response = await api.get(`/dashboard/simulations/history/${userId}`);
        return response.data;
    },

    shareSimulationWithPreparer: async (simulationId, preparerId) => {
        const response = await api.post('/dashboard/simulations/share', {
            simulation_id: simulationId,
            preparer_id: preparerId
        });
        return response.data;
    },

    exportSimulationPDF: async (simulationId) => {
        const response = await api.get(`/dashboard/simulations/${simulationId}/export`, {
            responseType: 'blob'
        });
        return response.data;
    },

    // ==========================================
    // TAX PREPARER SIMULATIONS
    // ==========================================
    runPreparerSimulation: async (clientId, simulationType, inputs) => {
        const response = await api.post('/dashboard/tax-professional/simulations', {
            client_id: clientId,
            simulation_type: simulationType,
            inputs
        });
        return response.data;
    },

    getClientSimulations: async (clientId) => {
        const response = await api.get(`/dashboard/tax-professional/clients/${clientId}/simulations`);
        return response.data;
    },

    runMultiYearProjection: async (clientId, years) => {
        const response = await api.post('/dashboard/tax-professional/projections', {
            client_id: clientId,
            projection_years: years
        });
        return response.data;
    },

    runRothConversionAnalysis: async (clientId, conversionData) => {
        const response = await api.post('/dashboard/tax-professional/roth-analysis', {
            client_id: clientId,
            conversion_data: conversionData
        });
        return response.data;
    },

    runSocialSecurityOptimization: async (clientId, clientData) => {
        const response = await api.post('/dashboard/tax-professional/ss-optimization', {
            client_id: clientId,
            client_data: clientData
        });
        return response.data;
    },

    // ==========================================
    // AI TAX ASSISTANT (NO PII)
    // ==========================================
    askTaxQuestion: async (question, context) => {
        const response = await api.post('/dashboard/ai-assistant/question', {
            question,
            context  // Optional: jurisdiction, year, etc.
        });
        return response.data;
    },

    runQuickScenario: async (scenarioInputs) => {
        const response = await api.post('/dashboard/ai-assistant/scenario', scenarioInputs);
        return response.data;
    },

    searchTaxLaw: async (searchTerm, jurisdiction) => {
        const response = await api.get('/dashboard/ai-assistant/tax-law-search', {
            params: { query: searchTerm, jurisdiction }
        });
        return response.data;
    },

    getFormInstructions: async (formNumber) => {
        const response = await api.get(`/dashboard/ai-assistant/form-instructions/${formNumber}`);
        return response.data;
    },

    // ==========================================
    // RESOLUTION CENTER
    // ==========================================
    getClientNotices: async (clientId) => {
        const response = await api.get(`/dashboard/resolution/notices/${clientId}`);
        return response.data;
    },

    createNoticeCase: async (clientId, noticeData) => {
        const response = await api.post('/dashboard/resolution/notices/create', {
            client_id: clientId,
            notice_data: noticeData
        });
        return response.data;
    },

    updateNoticeStatus: async (noticeId, status, notes) => {
        const response = await api.patch(`/dashboard/resolution/notices/${noticeId}`, {
            status,
            notes
        });
        return response.data;
    },

    generateResponseLetter: async (noticeId, responseType) => {
        const response = await api.post('/dashboard/resolution/generate-letter', {
            notice_id: noticeId,
            response_type: responseType
        });
        return response.data;
    },

    getPaymentPlanOptions: async (clientId, amountOwed) => {
        const response = await api.post('/dashboard/resolution/payment-plans', {
            client_id: clientId,
            amount_owed: amountOwed
        });
        return response.data;
    },

    calculateOICAmount: async (clientId, financialData) => {
        const response = await api.post('/dashboard/resolution/oic-calculator', {
            client_id: clientId,
            financial_data: financialData
        });
        return response.data;
    },

    requestPenaltyAbatement: async (clientId, penaltyData) => {
        const response = await api.post('/dashboard/resolution/penalty-abatement', {
            client_id: clientId,
            penalty_data: penaltyData
        });
        return response.data;
    },

    // ==========================================
    // ITIN MANAGEMENT
    // ==========================================
    createITINApplication: async (clientId, applicantData) => {
        const response = await api.post('/dashboard/itin/application', {
            client_id: clientId,
            applicant_data: applicantData
        });
        return response.data;
    },

    getITINStatus: async (applicationId) => {
        const response = await api.get(`/dashboard/itin/status/${applicationId}`);
        return response.data;
    },

    getITINDocumentChecklist: async (applicationType) => {
        const response = await api.get('/dashboard/itin/document-checklist', {
            params: { application_type: applicationType }
        });
        return response.data;
    },

    findNearbyCAA: async (zipCode) => {
        const response = await api.get('/dashboard/itin/find-caa', {
            params: { zip_code: zipCode }
        });
        return response.data;
    },

    trackITINRenewal: async (clientId) => {
        const response = await api.get(`/dashboard/itin/renewal-tracker/${clientId}`);
        return response.data;
    },

    // ==========================================
    // COMPLIANCE DEADLINES
    // ==========================================
    getClientDeadlines: async (clientId, jurisdictions) => {
        const response = await api.get(`/dashboard/compliance/deadlines/${clientId}`, {
            params: { jurisdictions }  // federal, state, local
        });
        return response.data;
    },

    getAllDeadlines: async (filters) => {
        const response = await api.get('/dashboard/compliance/all-deadlines', {
            params: filters  // date_range, jurisdiction, urgency
        });
        return response.data;
    },

    setDeadlineAlert: async (deadlineId, alertDays) => {
        const response = await api.post('/dashboard/compliance/set-alert', {
            deadline_id: deadlineId,
            alert_days_before: alertDays
        });
        return response.data;
    },

    getStateRequirements: async (state, entityType) => {
        const response = await api.get('/dashboard/compliance/state-requirements', {
            params: { state, entity_type: entityType }
        });
        return response.data;
    },

    getLocalTaxRequirements: async (city, county) => {
        const response = await api.get('/dashboard/compliance/local-requirements', {
            params: { city, county }
        });
        return response.data;
    },
};
