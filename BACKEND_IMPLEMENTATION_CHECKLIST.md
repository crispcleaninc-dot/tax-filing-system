# Backend Implementation Checklist

## Overview
This checklist tracks the implementation status of all backend API endpoints that support the Tax Preparer AI Assistant, Resolution Center, and Integration features.

All frontend service methods have been added to `tax-app-frontend/src/services/dashboard.js`. This document tracks the corresponding backend endpoint implementation.

---

## 🔗 Tax Software Integration Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Get Integrations | GET | `/dashboard/integrations/tax-software` | ⏳ | Returns list of connected tax software |
| Connect Software | POST | `/dashboard/integrations/tax-software/connect` | ⏳ | OAuth 2.0 connection flow |
| Sync Data | POST | `/dashboard/integrations/tax-software/sync` | ⏳ | Push data to tax software |
| Get Sync Status | GET | `/dashboard/integrations/tax-software/sync-status/:clientId` | ⏳ | Check sync progress |

**Dependencies:**
- ProConnect Tax API integration
- Lacerte Tax API integration
- Drake Tax XML import/export
- UltraTax CS Connect integration
- OAuth 2.0 authentication system

---

## 🧑‍💼 Taxpayer Simulation Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Run Simulation | POST | `/dashboard/taxpayer/simulations` | ⏳ | Execute retirement, deduction, credit, capital gains, HSA simulations |
| Save Scenario | POST | `/dashboard/simulations/save` | ⏳ | Save simulation for later review |
| Get History | GET | `/dashboard/simulations/history/:userId` | ⏳ | Retrieve past simulations |
| Share with Preparer | POST | `/dashboard/simulations/share` | ⏳ | Send simulation to tax preparer |
| Export PDF | GET | `/dashboard/simulations/:simulationId/export` | ⏳ | Generate PDF report |

**Simulation Engines to Implement:**
1. ✅ Retirement Contribution Optimizer (401k, HSA)
2. ✅ Itemized vs Standard Deduction Analyzer
3. ✅ Child Tax Credit & Dependent Optimizer
4. ✅ Capital Gains Tax Harvesting
5. ✅ HSA vs FSA Comparison

---

## 👨‍💼 Tax Preparer Simulation Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Run Preparer Simulation | POST | `/dashboard/tax-professional/simulations` | ⏳ | Professional planning tools |
| Get Client Simulations | GET | `/dashboard/tax-professional/simulations/:clientId` | ⏳ | View client's simulation requests |
| Multi-Year Projection | POST | `/dashboard/tax-professional/projections` | ⏳ | 5-10 year tax projection |
| Roth Conversion | POST | `/dashboard/tax-professional/roth-analysis` | ⏳ | Roth IRA conversion optimizer |
| Social Security | POST | `/dashboard/tax-professional/social-security` | ⏳ | SS claiming strategy |
| Estate Planning | POST | `/dashboard/tax-professional/estate-planning` | ⏳ | Estate tax projection with gifting |
| Entity Comparison | POST | `/dashboard/tax-professional/entity-comparison` | ⏳ | Sole prop vs S-Corp vs C-Corp |

**Professional Tools to Implement:**
1. ✅ Multi-Year Tax Projection (5-10 years)
2. ✅ Roth Conversion Optimizer
3. ✅ Social Security Optimization
4. ✅ Estate Tax Planning
5. ✅ Entity Structure Comparison

---

## 🤖 AI Tax Assistant Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Ask Tax Question | POST | `/dashboard/ai-assistant/question` | ⏳ | Natural language tax law queries |
| Quick Scenario | POST | `/dashboard/ai-assistant/scenario` | ⏳ | Fast calculations without PII |
| Search Tax Law | GET | `/dashboard/ai-assistant/tax-law-search` | ⏳ | Search IRC, IRS pubs, court cases |
| Get Form Instructions | GET | `/dashboard/ai-assistant/form-instructions/:formNumber` | ⏳ | Retrieve IRS form instructions |

**AI Knowledge Base Required:**
- ✅ Federal Tax Law (IRC sections)
- ✅ IRS Publications (all current)
- ✅ State Tax Law (50 states + DC)
- ✅ Local Tax Codes (major cities)
- ✅ Tax Court Cases (precedents)
- ✅ Form Instructions (federal & state)
- ✅ Tax Treaties (international)
- ✅ Circular 230 (representation)

**AI Model Requirements:**
- Natural language processing
- Context-aware responses
- Citation generation (IRC §, IRS Pub, etc.)
- Confidence scoring
- Jurisdiction detection
- 2-3 second response target

---

## 🏛️ Resolution Center Endpoints

### Status: ⏳ Pending Implementation

### IRS Notices

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Get Client Notices | GET | `/dashboard/resolution/notices/:clientId` | ⏳ | List all IRS notices for client |
| Create Notice Case | POST | `/dashboard/resolution/notices/create` | ⏳ | New notice case with auto-detection |
| Update Notice Status | PUT | `/dashboard/resolution/notices/:noticeId/status` | ⏳ | Track progress (pending, in-progress, resolved) |
| Generate Response | POST | `/dashboard/resolution/generate-letter` | ⏳ | Create response letter from template |

**Notice Types to Support:**
- ✅ CP2000 (Underreporter inquiry)
- ✅ CP14 (Balance due)
- ✅ CP501-503 (Balance due reminders)
- ✅ CP504 (Intent to seize refund)
- ✅ LT11 (Final notice - intent to levy)
- ✅ LT1058 (Final notice - right to hearing)

### Payment Plans & Collections

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Get Payment Options | GET | `/dashboard/resolution/payment-options/:clientId` | ⏳ | Short-term, long-term, OIC eligibility |
| Calculate OIC | POST | `/dashboard/resolution/oic-calculator` | ⏳ | Offer in Compromise calculation |
| Submit OIC Application | POST | `/dashboard/resolution/oic-submit` | ⏳ | Generate Form 656, 433-A/B |

**Payment Plan Types:**
- ✅ Short-term (≤120 days, $0 fee, <$100K owed)
- ✅ Long-term (≤72 months, $31 online, <$50K owed)
- ✅ Offer in Compromise (settle for less)
- ✅ Currently Not Collectible (financial hardship)

### Penalty Abatement

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Request Penalty Abatement | POST | `/dashboard/resolution/penalty-abatement` | ⏳ | FTA or reasonable cause request |
| Check FTA Eligibility | GET | `/dashboard/resolution/fta-eligibility/:clientId` | ⏳ | Verify 3-year clean record |

**Abatement Types:**
- ✅ First-Time Penalty Abatement (FTA)
- ✅ Reasonable Cause (death, illness, disaster, IRS error)

---

## 🆔 ITIN Management Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Create Application | POST | `/dashboard/itin/application` | ⏳ | New W-7 application |
| Get Application Status | GET | `/dashboard/itin/status/:applicationId` | ⏳ | Track IRS processing |
| Get Document Checklist | GET | `/dashboard/itin/document-checklist` | ⏳ | Required documents by scenario |
| Find Nearby CAA | GET | `/dashboard/itin/find-caa` | ⏳ | Locate Certifying Acceptance Agents |
| Track Renewal | GET | `/dashboard/itin/renewal-tracker/:clientId` | ⏳ | Alert for ITIN expiring if unused 3 years |

**ITIN Features:**
- ✅ Form W-7 step-by-step assistant
- ✅ Document tier system (passport vs national ID + birth certificate)
- ✅ Application method comparison (Mail, CAA, TAC)
- ✅ Family application management (spouse + dependents)
- ✅ Renewal tracking (expire if unused 3 years)
- ✅ CAA locator by ZIP code

---

## 📅 Compliance & Deadline Tracking Endpoints

### Status: ⏳ Pending Implementation

| Endpoint | Method | Route | Status | Notes |
|----------|--------|-------|--------|-------|
| Get Client Deadlines | GET | `/dashboard/compliance/deadlines/:clientId` | ⏳ | All deadlines for specific client |
| Get All Deadlines | GET | `/dashboard/compliance/all-deadlines` | ⏳ | Firm-wide deadline view |
| Set Deadline Alert | POST | `/dashboard/compliance/set-alert` | ⏳ | Configure 90/30/7/same-day alerts |
| Get State Requirements | GET | `/dashboard/compliance/state-requirements` | ⏳ | State-specific deadlines & forms |
| Get Local Requirements | GET | `/dashboard/compliance/local-requirements` | ⏳ | City/county tax requirements |

**Deadline Database Required:**

**Federal:**
- ✅ April 15: 1040 (individual), 1120 (C-Corp), Q1 estimated tax
- ✅ March 15: 1120-S (S-Corp), 1065 (Partnership)
- ✅ Quarterly: Form 941 (payroll), estimated taxes (Q1-Q4)
- ✅ Annual: Form 940 (FUTA), W-2, 1099, W-3, 1096

**State (Auto-detect by client address):**
- ✅ All 50 states + DC individual income tax deadlines
- ✅ State corporate/franchise tax deadlines
- ✅ State LLC annual fees (e.g., California $800)
- ✅ State payroll tax deadlines

**Local (Auto-detect by city/county):**
- ✅ NYC: Unincorporated Business Tax (UBT)
- ✅ Philadelphia: Wage tax 3.79%, Business income tax 6.25%
- ✅ San Francisco: Gross receipts tax, Payroll expense tax
- ✅ Other major cities with local income/business taxes

**Alert System:**
- ✅ 90 days before: Major deadlines approaching
- ✅ 30 days before: Critical warning
- ✅ 7 days before: Urgent alert
- ✅ Same day: Due today notification
- ✅ Email/SMS delivery system

---

## 🔐 Security & Compliance Requirements

### Authentication & Authorization
- [ ] OAuth 2.0 for tax software integrations
- [ ] JWT tokens for API authentication
- [ ] Role-based access control (taxpayer, preparer, admin)
- [ ] MFA support for sensitive operations

### Data Encryption
- [ ] TLS 1.3 for all API connections
- [ ] AES-256 encryption at rest
- [ ] PGP encryption for tax software data transfer
- [ ] Encrypted backup system

### Compliance Standards
- [ ] IRS Publication 1075 compliance (Federal Tax Information safeguards)
- [ ] SOC 2 Type II certification
- [ ] GDPR data processing agreements
- [ ] Annual security training for all users
- [ ] Background checks for system administrators

### Audit Trail
- [ ] Log all data transfers to/from tax software
- [ ] Track all IRS notice case updates
- [ ] Log all AI assistant queries (no PII)
- [ ] Track simulation runs and PDF exports
- [ ] Maintain 7-year retention for tax-related logs

---

## 📊 Database Schema Requirements

### New Tables Needed

#### `tax_software_integrations`
```sql
- id (PK)
- preparer_id (FK)
- software_name (ProConnect, Lacerte, Drake, UltraTax, ProSeries)
- oauth_credentials (encrypted)
- connection_status (active, disconnected, error)
- last_sync_date
- created_at, updated_at
```

#### `sync_history`
```sql
- id (PK)
- integration_id (FK)
- client_id (FK)
- sync_type (real-time, on-demand, scheduled)
- data_types_synced (W-2, 1099, bank, payroll, etc.)
- records_synced
- sync_status (success, partial, failed)
- error_log (if failed)
- synced_at
```

#### `taxpayer_simulations`
```sql
- id (PK)
- user_id (FK)
- simulation_type (retirement, deduction, credit, capital_gains, hsa)
- inputs (JSON)
- results (JSON)
- saved (boolean)
- shared_with_preparer_id (FK, nullable)
- pdf_generated (boolean)
- created_at
```

#### `preparer_simulations`
```sql
- id (PK)
- preparer_id (FK)
- client_id (FK)
- simulation_type (multi-year, roth, social_security, estate, entity)
- inputs (JSON)
- results (JSON)
- pdf_generated (boolean)
- created_at
```

#### `ai_assistant_queries`
```sql
- id (PK)
- preparer_id (FK)
- question (text)
- context (JSON - jurisdiction, year, etc.)
- ai_response (text)
- citations (JSON - IRC sections, IRS pubs)
- confidence_score (0-100)
- query_time_ms (response time)
- created_at
```

#### `irs_notice_cases`
```sql
- id (PK)
- client_id (FK)
- notice_type (CP2000, CP14, LT11, etc.)
- notice_date
- response_deadline
- amount_owed (if applicable)
- case_status (pending, in_progress, resolved, closed)
- response_strategy (accept, dispute, payment_plan, oic)
- response_letter_generated (boolean)
- resolution_date (nullable)
- created_at, updated_at
```

#### `payment_plans`
```sql
- id (PK)
- client_id (FK)
- notice_id (FK, nullable)
- plan_type (short_term, long_term, oic, cnc)
- amount_owed
- monthly_payment (if applicable)
- duration_months (if applicable)
- oic_offer_amount (if applicable)
- status (pending, approved, active, completed, defaulted)
- created_at, updated_at
```

#### `itin_applications`
```sql
- id (PK)
- client_id (FK)
- applicant_name
- applicant_relationship (self, spouse, dependent)
- application_reason (tax_return, treaty_benefit, etc.)
- application_method (mail, caa, tac)
- caa_agent_id (if applicable)
- w7_form_data (JSON)
- documents_submitted (JSON)
- application_date
- itin_number (nullable, filled when received)
- itin_received_date (nullable)
- renewal_due_date (nullable, 3 years from last use)
- status (pending, processing, approved, denied, renewal_needed)
- created_at, updated_at
```

#### `tax_deadlines`
```sql
- id (PK)
- jurisdiction (federal, state, local)
- state_code (2-letter, if state)
- city_name (if local)
- county_name (if local)
- form_type (1040, 1120-S, 941, etc.)
- deadline_date (annual recurring or specific year)
- entity_types_applicable (individual, s_corp, c_corp, partnership, llc)
- description
- penalty_for_late_filing
- created_at, updated_at
```

#### `deadline_alerts`
```sql
- id (PK)
- client_id (FK)
- deadline_id (FK)
- alert_days_before (90, 30, 7, 0)
- alert_method (email, sms, both)
- alert_sent (boolean)
- alert_sent_date (nullable)
- created_at
```

---

## 🧪 Testing Requirements

### Unit Tests
- [ ] Tax calculation engines (all 10 simulations)
- [ ] OIC calculator
- [ ] FTA eligibility checker
- [ ] Data mapping functions (W-2, 1099, bank → tax software)
- [ ] Deadline date calculations

### Integration Tests
- [ ] Tax software OAuth flow (ProConnect, Lacerte, Drake)
- [ ] OCR extraction → tax form mapping
- [ ] AI assistant query → response pipeline
- [ ] Simulation → PDF generation
- [ ] Notice case → response letter generation

### End-to-End Tests
- [ ] Complete tax software sync workflow
- [ ] Taxpayer runs simulation → shares with preparer → PDF export
- [ ] IRS notice upload → case creation → deadline tracking → response generation
- [ ] ITIN application → document checklist → CAA locator → status tracking

### Performance Tests
- [ ] AI assistant response time (<3 seconds target)
- [ ] Quick scenario calculation (<3 seconds target)
- [ ] Bulk deadline alert generation (1000+ clients)
- [ ] Tax software data sync (100+ W-2s, 1000+ bank transactions)

---

## 📈 Implementation Priority

### Phase 1: Foundation (Weeks 1-2)
1. ✅ Database schema creation
2. ✅ Authentication & authorization system
3. ✅ Base API routing structure
4. ✅ Error handling & logging

### Phase 2: AI Tax Assistant (Weeks 3-4)
1. ✅ AI knowledge base setup (federal, state, local tax law)
2. ✅ Natural language query processing
3. ✅ Quick scenario simulator (no PII)
4. ✅ Tax law search engine
5. ✅ Citation generation system

### Phase 3: Simulations (Weeks 5-6)
1. ✅ Taxpayer simulation engines (5 types)
2. ✅ Tax preparer professional tools (5 types)
3. ✅ Save/share/export functionality
4. ✅ PDF generation system

### Phase 4: Resolution Center (Weeks 7-8)
1. ✅ IRS notice detection & case management
2. ✅ Payment plan & OIC calculator
3. ✅ Penalty abatement system
4. ✅ Response letter generator
5. ✅ Deadline tracking & alerts

### Phase 5: ITIN Management (Week 9)
1. ✅ W-7 form assistant
2. ✅ Document checklist system
3. ✅ CAA locator (integration with IRS data)
4. ✅ Renewal tracking

### Phase 6: Tax Software Integration (Weeks 10-12)
1. ✅ ProConnect Tax API integration
2. ✅ Lacerte Tax API integration
3. ✅ Drake Tax XML import/export
4. ✅ Data mapping & transformation layer
5. ✅ Real-time sync vs on-demand sync

### Phase 7: Compliance Tracking (Week 13)
1. ✅ Deadline database setup (federal, state, local)
2. ✅ Auto-detection by client address/entity type
3. ✅ Alert system (90/30/7/0 days)
4. ✅ Email/SMS notification delivery

### Phase 8: Testing & Refinement (Weeks 14-15)
1. ✅ Full test suite execution
2. ✅ Performance optimization
3. ✅ Security audit
4. ✅ User acceptance testing with select preparers

### Phase 9: Launch (Week 16)
1. ✅ Production deployment
2. ✅ User training materials
3. ✅ Monitoring & support setup
4. ✅ Gradual rollout to tax preparers

---

## 📝 Documentation Files Reference

### Specifications
- [TAX_PREPARER_AI_ASSISTANT_SPEC.md](TAX_PREPARER_AI_ASSISTANT_SPEC.md) - Complete AI assistant technical specification
- [TAX_SOFTWARE_INTEGRATION_SPEC.md](TAX_SOFTWARE_INTEGRATION_SPEC.md) - Tax software integration details
- [DASHBOARD_FEATURES_SPEC.md](DASHBOARD_FEATURES_SPEC.md) - Original dashboard features
- [SYSTEM_OVERVIEW.md](SYSTEM_OVERVIEW.md) - System architecture

### Summaries
- [AI_ASSISTANT_SUMMARY.md](AI_ASSISTANT_SUMMARY.md) - AI assistant & resolution center summary
- [SIMULATION_AND_INTEGRATION_SUMMARY.md](SIMULATION_AND_INTEGRATION_SUMMARY.md) - Simulations & tax software integration summary

### Code
- [tax-app-frontend/src/services/dashboard.js](tax-app-frontend/src/services/dashboard.js) - All frontend API service methods (lines 87-349)

---

## ✅ Next Steps

1. **Review this checklist** with development team
2. **Prioritize Phase 1** (database schema, auth, routing)
3. **Set up development environment** for tax software API testing
4. **Acquire test credentials** for ProConnect, Lacerte, Drake APIs
5. **Begin AI knowledge base setup** (federal, state, local tax law)
6. **Create sprint plan** for 16-week implementation

---

**Last Updated:** 2024-12-15
**Status:** All specifications complete, ready for backend implementation
**Estimated Completion:** 16 weeks from Phase 1 start
