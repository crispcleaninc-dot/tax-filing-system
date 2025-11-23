# Tax Middleware - Role-Based Dashboard System

Complete multi-user dashboard architecture with role-based access control for tax filing and payroll management.

## User Roles & Capabilities

### 1. Taxpayers (Individual Clients)
**Access Level:** Personal data only

**Features:**
- Personal tax return status & progress
- Income tracking from multiple sources (W-2, 1099, etc.)
- AI-powered tax optimization recommendations
- Document upload and status tracking
- Tax professional communication
- Refund/liability estimates
- Important deadline reminders

**Dashboard Components:**
- Tax Status Card with completion percentage
- Income Sources visualization
- Optimization opportunities with savings calculator
- Document checklist (W-2, 1099, receipts)
- Tax timeline with key dates
- Quick actions (upload, review forms, ask questions)

---

### 2. Business Owners
**Access Level:** Multi-entity management

**Features:**
- Multiple business entity management (switch between companies)
- Payroll management and employee directory
- Quarterly tax payment tracking (941, 940, state)
- Employee W-2 generation
- Department-level payroll analysis
- Cash flow and P&L overview
- Compliance checklist
- Tax deadline calendar

**Dashboard Views:**
- **Overview:** Revenue, payroll, tax liability, net income
- **Payroll:** Recent pay runs, by-department analysis, YTD summaries
- **Taxes:** Federal/state liabilities, upcoming deadlines, tax forms
- **Employees:** Directory, headcount metrics, YTD earnings

**Unique Features:**
- Entity selector for multi-business owners
- Payroll calendar integration
- Department-wise cost allocation
- Employee onboarding workflows
- Finch integration for automated payroll sync

---

### 3. Tax Professionals (Preparers/CPAs)
**Access Level:** Multi-client portfolio management

**Features:**
- Client portfolio dashboard with search/filter
- Workload management (pending returns, reviews, deadlines)
- Bulk document review
- Client communication hub (messages, notes, tasks)
- Return status tracking (draft → review → filed)
- Time tracking and billing integration
- Multi-client optimization engine
- E-signature workflow

**Dashboard Components:**
- Client list with filters (status, deadline, risk level)
- Pending actions by client
- Revenue pipeline (billable hours, estimates)
- Team workload distribution
- Upcoming client deadlines
- Recent client activity feed
- Performance metrics (returns filed, avg. refund, client satisfaction)

**Workflow Tools:**
- Assign clients to team members
- Set review priorities
- Bulk status updates
- Template recommendations
- Audit risk flagging

---

### 4. Admin/Super Users (System Operators)
**Access Level:** Full system access

**Features:**
- System-wide analytics and KPIs
- User management (taxpayers, businesses, professionals)
- Integration health monitoring (Finch, QuickBooks, Plaid)
- Revenue and usage analytics
- Feature flag management
- Billing and subscription management
- Audit log viewer
- Performance monitoring (API latency, error rates)
- Support ticket management

**Dashboard Metrics:**
- Total users by role
- Active integrations (Finch, QBO, Plaid)
- Returns filed (YTD, by month)
- Revenue metrics (MRR, ARR, churn)
- System health (uptime, API latency)
- Storage usage
- Background job status
- Error rate trends

**Admin Tools:**
- User impersonation (for support)
- Database query tool
- Export reports (CSV, PDF)
- Feature flag toggle
- Integration credential management
- Email notification templates
- Webhook configuration

---

## Technical Architecture

### Frontend (React + TypeScript)

**File Structure:**
```
tax-app-frontend/src/
├── contexts/
│   └── AuthContext.jsx          # Role-based access control
├── components/
│   ├── Dashboard/
│   │   ├── TaxpayerDashboard.jsx
│   │   ├── BusinessOwnerDashboard.jsx
│   │   ├── TaxProfessionalDashboard.jsx (TODO)
│   │   └── AdminDashboard.jsx (TODO)
│   └── shared/
│       ├── LoadingSpinner.jsx
│       ├── StatCard.jsx
│       └── [other shared components]
├── services/
│   ├── dashboard.js             # API calls for all dashboards
│   └── api.js                   # Base HTTP client
├── utils/
│   └── formatters.js            # Currency, date, SSN formatting
└── App.jsx                      # Route configuration
```

**Key Features:**
- Context-based authentication with role detection
- Conditional rendering based on user role
- Shared components for consistency
- Responsive design (mobile-friendly)
- Real-time data updates via polling/WebSocket (future)

---

### Backend API Endpoints

**Authentication:**
```
POST   /api/v1/auth/register       # Register new user
POST   /api/v1/auth/login          # Login (returns role)
GET    /api/v1/auth/profile        # Get current user + role
```

**Taxpayer Dashboard:**
```
GET    /api/v1/dashboard/taxpayer?year=2024
Response: {
  tax_status: { status, completion_percentage, action_items },
  total_income: number,
  total_withheld: number,
  estimated_balance: number,
  recommendations: [{ title, savings, steps }],
  income_sources: [{ name, amount, icon }],
  documents: [{ name, status }],
  deadlines: [{ title, date }]
}
```

**Business Owner Dashboard:**
```
GET    /api/v1/dashboard/business/:businessId?year=2024
Response: {
  total_revenue: number,
  total_payroll: number,
  tax_liability: number,
  employee_count: number,
  payroll: { recent_pay_runs, by_department, ytd_summary },
  taxes: { federal_liability, state_liability, upcoming_deadlines },
  employees: [{ name, department, ytd_earnings }]
}
```

**Tax Professional Dashboard (TODO):**
```
GET    /api/v1/dashboard/professional
GET    /api/v1/dashboard/professional/clients?status=pending
Response: {
  client_count: number,
  pending_returns: number,
  billable_hours: number,
  clients: [{ name, status, deadline, priority }],
  team_workload: [{ member, active_returns }]
}
```

**Admin Dashboard (TODO):**
```
GET    /api/v1/dashboard/admin
GET    /api/v1/dashboard/admin/metrics?period=30d
Response: {
  total_users: number,
  active_integrations: number,
  returns_filed_ytd: number,
  mrr: number,
  system_health: { uptime, latency, error_rate },
  recent_activity: [{ type, user, timestamp }]
}
```

---

## Database Schema Additions

**User Roles Table:**
```sql
CREATE TABLE user_roles (
    role_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_name VARCHAR(50) UNIQUE NOT NULL,
    permissions JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO user_roles (role_name, permissions) VALUES
('taxpayer', '{"view_own_data": true, "upload_documents": true}'),
('business_owner', '{"manage_payroll": true, "view_employees": true, "manage_entities": true}'),
('tax_professional', '{"view_client_data": true, "file_returns": true, "manage_clients": true}'),
('admin', '{"full_access": true}');
```

**User-Entity Mapping (for Business Owners):**
```sql
CREATE TABLE user_entities (
    mapping_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES taxpayers(taxpayer_id),
    entity_id UUID REFERENCES businesses(business_id),
    role_in_entity VARCHAR(50), -- 'owner', 'accountant', 'viewer'
    created_at TIMESTAMP DEFAULT NOW()
);
```

**Client-Professional Assignment:**
```sql
CREATE TABLE client_assignments (
    assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES taxpayers(taxpayer_id),
    professional_id UUID REFERENCES taxpayers(taxpayer_id),
    assigned_at TIMESTAMP DEFAULT NOW(),
    status VARCHAR(50) DEFAULT 'active'
);
```

---

## Security & Permissions

### Role-Based Access Control (RBAC)

**Middleware:**
```javascript
// backend/src/middleware/auth.js
export const authorizeRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }
        next();
    };
};
```

**Usage:**
```javascript
// Taxpayer-only endpoint
router.get('/dashboard/taxpayer',
    authenticateToken,
    authorizeRole('taxpayer'),
    getTaxpayerDashboard
);

// Business owner or admin
router.get('/dashboard/business/:id',
    authenticateToken,
    authorizeRole('business_owner', 'admin'),
    getBusinessDashboard
);

// Tax professional only
router.get('/dashboard/professional',
    authenticateToken,
    authorizeRole('tax_professional', 'admin'),
    getProfessionalDashboard
);

// Admin only
router.get('/dashboard/admin',
    authenticateToken,
    authorizeRole('admin'),
    getAdminDashboard
);
```

---

## Data Privacy & Compliance

### PII Protection
- SSN encrypted at rest (AES-256)
- Masked SSN in UI (XXX-XX-1234)
- Row-level security (users only see their own data)
- Audit logging for all data access

### GDPR/CCPA Compliance
- Data export functionality
- Right to deletion
- Consent management
- Data retention policies

---

## Optimization Recommendations Engine

### How It Works

1. **Data Collection:**
   - Analyze income sources (W-2, 1099, business income)
   - Review deductions taken vs available
   - Check retirement contributions
   - Identify tax credits (EITC, CTC, education)

2. **Recommendation Generation:**
   ```javascript
   // Example recommendation
   {
       title: "Max out your 401(k) contributions",
       description: "You're contributing $10,000/year. Increase to $23,000 to reduce taxable income.",
       potential_savings: 5520, // $13,000 * 24% tax bracket
       priority: "high",
       difficulty: "easy",
       steps: [
           "Contact your HR department",
           "Increase contribution percentage to 15%",
           "Update will take effect next pay period"
       ],
       deadline: "2024-12-31"
   }
   ```

3. **Machine Learning (Future):**
   - Train on historical returns
   - Identify patterns for similar taxpayers
   - Predict audit risk
   - Suggest optimal filing strategies

---

## Next Steps

### Phase 1 (Current)
- ✅ Taxpayer Dashboard
- ✅ Business Owner Dashboard
- ✅ AuthContext with role-based access
- ✅ Shared components (StatCard, LoadingSpinner)
- ✅ Utility functions (formatters)

### Phase 2 (In Progress)
- 🔄 Tax Professional Dashboard
- 🔄 Admin Dashboard
- 🔄 Backend API endpoints for all dashboards
- 🔄 Database schema updates for roles

### Phase 3 (Upcoming)
- WebSocket for real-time updates
- Notification system (email, in-app)
- Advanced analytics and charts
- Mobile app (React Native)
- AI-powered tax assistant chatbot

---

## Demo Credentials

After seeding the database:

| Email | Password | Role | Features |
|-------|----------|------|----------|
| taxpayer@tax.com | taxpayer123 | Taxpayer | Personal tax dashboard |
| business@tax.com | business123 | Business Owner | Multi-entity, payroll, employees |
| preparer@tax.com | preparer123 | Tax Professional | Client portfolio management |
| admin@tax.com | admin123 | Admin | Full system access |

---

## Testing the Dashboards

```bash
# 1. Start backend
cd backend
npm run dev

# 2. Start frontend
cd tax-app-frontend
npm run dev

# 3. Login with different roles
# Navigate to http://localhost:5173
# Login as taxpayer@tax.com -> See taxpayer dashboard
# Login as business@tax.com -> See business dashboard with entity selector
# Login as preparer@tax.com -> See professional dashboard (TODO)
# Login as admin@tax.com -> See admin dashboard (TODO)
```

---

Built with security, scalability, and user experience in mind for modern tax middleware applications.
