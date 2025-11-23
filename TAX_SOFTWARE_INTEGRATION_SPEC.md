# Tax Preparation Software Integration Specification

## Overview
Core focus: Bring data into tax return software in real-time or upon integration request. This middleware acts as the data aggregation layer between various financial sources and professional tax preparation software.

## Supported Tax Preparation Software

### 1. **ProConnect Tax (Intuit)**
- **Integration Type:** API + OAuth 2.0
- **Real-time sync:** Yes
- **Data flow:** Bidirectional
- **Supported forms:** 1040, 1120, 1120-S, 1065, 990
- **Features:**
  - Auto-populate W-2, 1099 data from OCR
  - Bank transaction categorization → Schedule C
  - Payroll data → Form 941, W-2 generation
  - Investment transactions → Schedule D, Form 8949

### 2. **Lacerte Tax (Intuit)**
- **Integration Type:** API + Data Import
- **Real-time sync:** Yes
- **Data flow:** Push to Lacerte
- **Supported forms:** All federal and state forms
- **Features:**
  - Direct data push from middleware
  - Multi-entity consolidation
  - State apportionment automation
  - K-1 generation from partnership data

### 3. **Drake Tax**
- **Integration Type:** XML Import/Export
- **Real-time sync:** On-demand
- **Data flow:** XML file exchange
- **Supported forms:** 1040, business returns
- **Features:**
  - Standardized XML format
  - Batch import capability
  - Document attachment links

### 4. **UltraTax CS (Thomson Reuters)**
- **Integration Type:** API + CS Connect
- **Real-time sync:** Yes
- **Data flow:** Bidirectional
- **Supported forms:** All forms
- **Features:**
  - CS Connect integration
  - Multi-office synchronization
  - Engagement letter workflow
  - Document management sync

### 5. **ProSeries (Intuit)**
- **Integration Type:** API
- **Real-time sync:** Yes
- **Data flow:** Push to ProSeries
- **Supported forms:** 1040, 1120, 1120-S, 1065
- **Features:**
  - Consumer-grade interface
  - Simplified data mapping
  - E-file integration

## Data Flow Architecture

```
Financial Sources → Tax Middleware → Tax Prep Software → IRS e-file
     ↓                    ↓                  ↓
  - Banks            - Aggregate         - Prepare
  - Payroll          - Categorize        - Review
  - QuickBooks       - OCR Extract       - Calculate
  - Receipts         - Validate          - File
  - Statements       - Transform
```

## Integration Methods

### Method 1: Real-Time API Sync
```javascript
// Continuous sync as data arrives
{
  "mode": "realtime",
  "triggers": [
    "new_w2_uploaded",
    "bank_transaction_synced",
    "payroll_data_updated",
    "document_categorized"
  ],
  "target_software": "ProConnect",
  "auto_populate": true
}
```

### Method 2: On-Demand Push
```javascript
// Preparer requests data when ready
{
  "mode": "on_demand",
  "preparer_action": "click_sync_button",
  "data_package": {
    "income": [...],
    "deductions": [...],
    "documents": [...]
  },
  "target_software": "Lacerte"
}
```

### Method 3: Scheduled Batch
```javascript
// Nightly or weekly sync
{
  "mode": "scheduled",
  "frequency": "daily",
  "time": "2:00 AM EST",
  "data_cutoff": "end_of_day",
  "target_software": "UltraTax"
}
```

## Data Mapping Specification

### W-2 Data → Tax Software
```javascript
{
  "form": "W-2",
  "ocr_extracted": {
    "box_1_wages": 85000.00,
    "box_2_federal_tax": 12750.00,
    "box_3_ss_wages": 85000.00,
    "box_4_ss_tax": 5270.00,
    "box_5_medicare_wages": 85000.00,
    "box_6_medicare_tax": 1232.50,
    "box_12_codes": [
      {"code": "D", "amount": 5500.00}  // 401k
    ],
    "box_16_state_wages": 85000.00,
    "box_17_state_tax": 4250.00
  },
  "mapped_to": {
    "software": "ProConnect",
    "form_location": "1040 > Wages > W-2 Entry #1",
    "validation": "passed",
    "conflicts": []
  }
}
```

### Bank Transactions → Schedule C
```javascript
{
  "source": "Plaid - Chase Business Checking",
  "transactions": [
    {
      "date": "2024-03-15",
      "amount": -450.00,
      "description": "Office Depot - Supplies",
      "ai_category": "Office Supplies",
      "schedule_c_line": "18 - Office expense",
      "confidence": 0.95,
      "preparer_review": "approved"
    }
  ],
  "aggregated_totals": {
    "line_8_advertising": 12500.00,
    "line_18_office_expense": 8900.00,
    "line_27a_other_expenses": 15600.00
  }
}
```

### Payroll → Form 941
```javascript
{
  "source": "Finch - Gusto Payroll",
  "quarter": "Q4 2024",
  "data": {
    "line_2_wages": 125000.00,
    "line_3_federal_tax": 18750.00,
    "line_5a_taxable_ss_wages": 125000.00,
    "line_5c_taxable_medicare": 125000.00,
    "line_16_total_deposits": 22000.00
  },
  "mapped_to": {
    "software": "ProConnect",
    "form": "941",
    "auto_populated": true,
    "requires_review": false
  }
}
```

### QuickBooks → Business Return
```javascript
{
  "source": "QuickBooks Online",
  "sync_type": "full_books",
  "data_elements": {
    "income_statement": {
      "revenue": 845250.00,
      "cogs": 312800.00,
      "operating_expenses": 346095.00,
      "net_income": 186355.00
    },
    "balance_sheet": {
      "assets": 425000.00,
      "liabilities": 180000.00,
      "equity": 245000.00
    },
    "depreciation_schedule": [...]
  },
  "mapped_to": {
    "software": "Lacerte",
    "form": "1120-S",
    "schedules": ["M-1", "M-2", "K-1"],
    "auto_generated": ["K-1 for John Smith (75%)", "K-1 for Sarah Johnson (25%)"]
  }
}
```

## Taxpayer Simulation Engine

### Personal Tax Scenarios for Taxpayers

#### 1. Retirement Contribution Optimizer
```javascript
{
  "simulation_type": "retirement_optimization",
  "inputs": {
    "current_income": 125450.00,
    "current_401k": 5500.00,
    "age": 42,
    "filing_status": "married_joint"
  },
  "scenarios": [
    {
      "name": "Current (Baseline)",
      "401k_contribution": 5500.00,
      "agi": 119950.00,
      "tax_liability": 18240.00
    },
    {
      "name": "Max 401(k) - $23,000",
      "401k_contribution": 23000.00,
      "agi": 102450.00,
      "tax_liability": 15840.00,
      "tax_savings": 2400.00,
      "recommendation": "Increase contributions by $1,458/month"
    },
    {
      "name": "Max 401(k) + HSA",
      "401k_contribution": 23000.00,
      "hsa_contribution": 8300.00,
      "agi": 94150.00,
      "tax_liability": 14250.00,
      "tax_savings": 3990.00,
      "recommendation": "Add HSA-eligible health plan"
    }
  ],
  "ai_recommendation": "Maximize 401(k) contributions to save $2,400 in taxes and build retirement wealth. If available, add HSA for additional $1,590 savings.",
  "export": "pdf",
  "share_with_preparer": true
}
```

#### 2. Itemized vs Standard Deduction Analyzer
```javascript
{
  "simulation_type": "deduction_optimizer",
  "inputs": {
    "mortgage_interest": 8500.00,
    "property_tax": 7200.00,
    "state_income_tax": 4250.00,
    "charitable_contributions": 2100.00,
    "medical_expenses": 3800.00
  },
  "scenarios": [
    {
      "name": "Standard Deduction",
      "deduction": 29200.00,
      "tax_liability": 18240.00
    },
    {
      "name": "Itemized (Current)",
      "total_itemized": 22050.00,
      "deduction": 22050.00,
      "tax_liability": 19812.00,
      "result": "Standard deduction is better by $1,572"
    },
    {
      "name": "Itemized + Bunching Strategy",
      "strategy": "Bunch 2 years of charitable giving into current year",
      "charitable_contributions": 6300.00,  // 2100 * 3 years
      "total_itemized": 30250.00,
      "deduction": 30250.00,
      "tax_liability": 17988.00,
      "tax_savings": 252.00,
      "recommendation": "Bunch charitable contributions in alternate years"
    }
  ]
}
```

#### 3. Child Tax Credit & Dependent Optimizer
```javascript
{
  "simulation_type": "dependent_optimizer",
  "inputs": {
    "dependents": [
      {
        "name": "Emma",
        "age": 21,
        "relationship": "daughter",
        "student": "full_time_college",
        "support_provided": 15000.00
      },
      {
        "name": "Lucas",
        "age": 8,
        "relationship": "son",
        "childcare_expenses": 8000.00
      }
    ]
  },
  "scenarios": [
    {
      "name": "Current Credits",
      "child_tax_credit": 2000.00,  // Lucas
      "education_credit": 2500.00,  // Emma - American Opportunity
      "dependent_care_credit": 1200.00,  // Lucas childcare
      "total_credits": 5700.00
    },
    {
      "name": "Optimized Strategy",
      "changes": [
        "Claim American Opportunity Credit for Emma (4 years max)",
        "Maximize dependent care FSA ($5,000) + claim credit on excess",
        "Ensure Lucas qualifies for full Child Tax Credit"
      ],
      "child_tax_credit": 2000.00,
      "education_credit": 2500.00,
      "dependent_care_fsa": 5000.00,
      "dependent_care_credit": 600.00,  // On $3,000 excess
      "total_tax_benefit": 7600.00,
      "additional_savings": 1900.00
    }
  ]
}
```

#### 4. Capital Gains Harvesting
```javascript
{
  "simulation_type": "capital_gains_strategy",
  "inputs": {
    "taxable_income": 125450.00,
    "unrealized_gains": 28500.00,
    "unrealized_losses": -8200.00,
    "realized_gains_ytd": 0.00
  },
  "scenarios": [
    {
      "name": "No Action",
      "capital_gains_tax": 0.00,
      "taxable_income": 125450.00
    },
    {
      "name": "Tax Loss Harvesting",
      "action": "Realize $8,200 in losses to offset future gains",
      "carryforward_loss": 8200.00,
      "benefit_next_year": 1230.00,
      "recommendation": "Harvest losses before year-end"
    },
    {
      "name": "Gains Realization Strategy",
      "analysis": "Income of $125,450 puts you in 15% capital gains bracket (up to $123,250 for MFJ)",
      "action": "You're $2,200 over the 0% bracket threshold",
      "recommendation": "Defer gains to next year or offset with losses",
      "optimal_gain_realization": 0.00
    }
  ]
}
```

#### 5. HSA vs FSA Comparison
```javascript
{
  "simulation_type": "health_savings_optimizer",
  "inputs": {
    "annual_medical_expenses": 4500.00,
    "employer_health_plan": "PPO",
    "hsa_eligible": true
  },
  "scenarios": [
    {
      "name": "Current - FSA",
      "fsa_contribution": 3050.00,  // Max 2024
      "tax_savings": 732.00,  // 24% bracket
      "unused_funds": "forfeit $0 (use-it-or-lose-it)"
    },
    {
      "name": "Switch to HSA",
      "hsa_contribution": 8300.00,  // Family max 2024
      "employer_contribution": 1000.00,
      "tax_savings": 1992.00,  // 24% bracket
      "investment_growth": "Can invest excess, grows tax-free",
      "retirement_benefit": "Triple tax advantage: deductible, grows tax-free, withdraws tax-free for medical",
      "additional_benefit": 1260.00
    }
  ],
  "ai_recommendation": "Switch to HSA-eligible plan and contribute $8,300. Save $1,260 more in taxes plus build retirement medical fund."
}
```

## Tax Preparer Simulation Engine

### Professional Planning Tools

#### 1. Multi-Year Tax Projection
```javascript
{
  "simulation_type": "multi_year_projection",
  "client": "John & Sarah Smith",
  "inputs": {
    "2024_income": 125450.00,
    "income_growth_rate": 0.03,
    "retirement_age": 65,
    "current_age": 42
  },
  "projection_years": 5,
  "scenarios": [
    {
      "year": 2024,
      "income": 125450.00,
      "tax_liability": 18240.00,
      "effective_rate": 14.5
    },
    {
      "year": 2025,
      "income": 129214.00,
      "tax_liability": 18852.00,
      "effective_rate": 14.6,
      "bracket_change": "Approaching next bracket at $134,000"
    },
    {
      "year": 2026,
      "income": 133090.00,
      "tax_liability": 19548.00,
      "effective_rate": 14.7,
      "recommendation": "Consider Roth conversion while in 22% bracket"
    }
  ],
  "long_term_strategies": [
    "Max out retirement accounts now (22% deduction)",
    "Plan Roth conversions before RMDs begin",
    "Harvest capital losses in low-income years"
  ]
}
```

#### 2. Roth Conversion Optimizer
```javascript
{
  "simulation_type": "roth_conversion_analysis",
  "client_data": {
    "traditional_ira": 485000.00,
    "current_age": 58,
    "rmd_age": 73,
    "current_bracket": "24%",
    "retirement_bracket_estimate": "32%"
  },
  "scenarios": [
    {
      "name": "No Conversion",
      "projected_rmd_age_73": 28500.00,
      "tax_on_rmd": 9120.00,
      "lifetime_ira_tax": 178500.00
    },
    {
      "name": "Annual $50K Conversion (ages 58-72)",
      "annual_conversion": 50000.00,
      "years": 15,
      "total_converted": 750000.00,
      "conversion_tax_paid": 180000.00,  // 24% bracket
      "future_rmd": 0.00,
      "lifetime_savings": 52500.00,
      "tax_free_growth": "All future growth is tax-free"
    },
    {
      "name": "Optimal: Fill 24% Bracket Each Year",
      "strategy": "Convert up to top of 24% bracket annually",
      "annual_conversion": 68000.00,
      "conversion_tax": 16320.00,
      "benefit": "Maximize conversions before jumping to 32% bracket"
    }
  ],
  "ai_recommendation": "Convert $68,000/year for next 8 years while in 24% bracket. Save $52,500 in lifetime taxes."
}
```

#### 3. Social Security Optimization
```javascript
{
  "simulation_type": "social_security_optimizer",
  "client_data": {
    "age": 62,
    "fra_benefit": 2800.00,  // Full retirement age benefit
    "spouse_age": 60,
    "spouse_fra_benefit": 1900.00,
    "life_expectancy": 85
  },
  "scenarios": [
    {
      "name": "Claim at 62",
      "monthly_benefit": 1960.00,  // 70% of FRA
      "lifetime_benefits": 540480.00,  // To age 85
      "tax_impact": "Benefits taxed at ordinary rates"
    },
    {
      "name": "Claim at FRA (67)",
      "monthly_benefit": 2800.00,
      "lifetime_benefits": 604800.00,
      "additional_lifetime": 64320.00
    },
    {
      "name": "Delay to 70",
      "monthly_benefit": 3472.00,  // 124% of FRA
      "lifetime_benefits": 625320.00,
      "additional_lifetime": 84840.00,
      "recommendation": "Delay if can afford - maximize survivor benefit"
    },
    {
      "name": "Optimized: Spouse Claims 62, Primary Delays to 70",
      "strategy": "Smaller earner claims early, larger delays",
      "combined_lifetime": 1145760.00,
      "benefit": "Maximum household benefits + survivor protection"
    }
  ]
}
```

#### 4. Estate Tax Planning
```javascript
{
  "simulation_type": "estate_tax_projection",
  "client_data": {
    "total_assets": 15000000.00,
    "annual_growth_rate": 0.06,
    "estate_tax_exemption_2024": 13610000.00,
    "ages": {"client": 65, "spouse": 63}
  },
  "scenarios": [
    {
      "name": "No Planning",
      "projected_estate_age_85": 48280000.00,
      "estate_tax": 13868000.00,  // 40% on excess
      "to_heirs": 34412000.00
    },
    {
      "name": "Annual Gifting Strategy",
      "annual_gifts": 36000.00,  // $18K per person × 2 recipients
      "years": 20,
      "total_gifted": 720000.00,
      "estate_reduction": 1840000.00,  // With growth
      "estate_tax_saved": 736000.00
    },
    {
      "name": "ILIT + Gifting",
      "life_insurance": 5000000.00,
      "ilit_premium": 45000.00,
      "estate_tax_saved": 2000000.00,
      "to_heirs": 41692000.00,
      "additional_benefit": 7280000.00
    }
  ],
  "ai_recommendation": "Implement ILIT with annual gifting to save $7.28M in estate taxes. Start immediately - growth compounds tax savings."
}
```

#### 5. Entity Structure Comparison (Advanced)
```javascript
{
  "simulation_type": "entity_comparison_detailed",
  "business_data": {
    "revenue": 845250.00,
    "net_income": 186355.00,
    "owner_w2_reasonable": 120000.00,
    "self_employment_tax_rate": 0.153
  },
  "scenarios": [
    {
      "entity": "Sole Proprietor / Single-Member LLC",
      "net_income": 186355.00,
      "self_employment_tax": 28513.00,
      "qbi_deduction": 37271.00,  // 20% of QBI
      "total_tax": 42180.00,
      "effective_rate": 22.6
    },
    {
      "entity": "S-Corporation",
      "w2_salary": 120000.00,
      "k1_distribution": 66355.00,
      "self_employment_tax": 0.00,  // No SE tax on K-1
      "fica_on_w2": 9180.00,
      "qbi_deduction": 13271.00,
      "total_tax": 33780.00,
      "savings_vs_sole_prop": 8400.00,
      "five_year_savings": 42000.00
    },
    {
      "entity": "C-Corporation",
      "corporate_tax_21pct": 39135.00,
      "dividend_to_owner": 127220.00,
      "dividend_tax_15pct": 19083.00,
      "total_tax": 58218.00,
      "analysis": "Higher total tax - not optimal for this income level"
    }
  ],
  "ai_recommendation": "S-Corp election saves $8,400/year ($42K over 5 years). File Form 2553 before March 15."
}
```

## Real-Time Data Sync Implementation

### Integration Dashboard for Preparers

```javascript
{
  "preparer_dashboard": {
    "connected_software": "ProConnect Tax",
    "sync_status": "active",
    "last_sync": "2024-12-15 14:32:00",
    "data_sources": [
      {
        "source": "Plaid - Bank Accounts",
        "status": "synced",
        "last_update": "2024-12-15 14:30:00",
        "transactions": 247,
        "auto_categorized": 238,
        "needs_review": 9
      },
      {
        "source": "Finch - Gusto Payroll",
        "status": "synced",
        "last_update": "2024-12-15 08:00:00",
        "w2_forms": 12,
        "form_941_q4": "complete",
        "auto_populated": true
      },
      {
        "source": "QuickBooks Online",
        "status": "synced",
        "last_update": "2024-12-15 12:00:00",
        "p_and_l": "ready",
        "balance_sheet": "ready",
        "depreciation": "ready"
      },
      {
        "source": "Client Document Upload",
        "status": "active",
        "documents": [
          {"type": "W-2", "count": 1, "ocr_status": "complete"},
          {"type": "1099-NEC", "count": 3, "ocr_status": "complete"},
          {"type": "1098-mortgage", "count": 1, "ocr_status": "complete"},
          {"type": "receipts", "count": 47, "ocr_status": "processing"}
        ]
      }
    ],
    "ready_to_push": true,
    "conflicts": [],
    "actions": [
      {
        "button": "Push All Data to ProConnect",
        "impact": "Populate 1040, Schedule C, and supporting forms",
        "estimated_time_saved": "4.5 hours"
      },
      {
        "button": "Review 9 Uncategorized Transactions",
        "required": true
      },
      {
        "button": "Run Tax Simulations for Client Review",
        "recommended": true
      }
    ]
  }
}
```

## API Endpoints for Integration

### Dashboard Service Integration Endpoints

```javascript
// Add to dashboard.js service

export const dashboardService = {
    // ... existing methods ...

    // TAX SOFTWARE INTEGRATION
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

    // TAXPAYER SIMULATIONS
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

    // TAX PREPARER SIMULATIONS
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
    }
};
```

## Benefits of Integration

### For Taxpayers:
1. **Automated data entry** - No manual typing of W-2, 1099 data
2. **Real-time status** - See when preparer receives data
3. **Simulation tools** - Model tax scenarios before filing
4. **Faster processing** - Data flows directly to tax software

### For Tax Preparers:
5. **Time savings** - 4-6 hours per return saved
6. **Accuracy** - OCR + AI categorization reduces errors
7. **Client communication** - Built-in simulation sharing
8. **Multi-source aggregation** - All data in one place

### For Business Owners:
9. **Continuous compliance** - Real-time payroll tax tracking
10. **Strategic planning** - Entity structure comparisons
11. **Cash flow projection** - Tax liability forecasting
12. **State/local automation** - Auto-detect filing requirements

## Security & Compliance

### Data Encryption
- **In transit:** TLS 1.3
- **At rest:** AES-256
- **Tax software API:** OAuth 2.0 with refresh tokens
- **Audit trail:** All data transfers logged with timestamps

### IRS Publication 1075 Compliance
- Safeguard Federal Tax Information (FTI)
- Background checks for all admins
- Annual security awareness training
- Incident response plan

### SOC 2 Type II Controls
- Access controls and authentication
- Change management procedures
- Data backup and recovery
- Availability and performance monitoring
