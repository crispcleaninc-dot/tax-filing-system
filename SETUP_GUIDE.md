# Tax Filing System - Complete Setup Guide

This guide walks you through setting up the complete Tax Filing System with backend API, database, and Finch OAuth integration.

## Architecture Overview

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  Frontend       │────────▶│  Backend API    │────────▶│  PostgreSQL     │
│  (React)        │         │  (Express)      │         │  Database       │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
         │                           │
         │                           │
         │                           ▼
         │                  ┌─────────────────┐
         └─────────────────▶│  Finch API      │
                            │  (OAuth)        │
                            └─────────────────┘
```

## Prerequisites

Install the following on your system:

1. **Node.js 18+** - [Download](https://nodejs.org/)
2. **PostgreSQL 14+** - [Download](https://www.postgresql.org/download/)
3. **Git** (optional) - [Download](https://git-scm.com/)

## Part 1: Database Setup

### Step 1: Install PostgreSQL

**Windows:**
- Download installer from postgresql.org
- Run installer, set password for `postgres` user
- Note the port (default: 5432)

**macOS (via Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Linux:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Create Database

Open PostgreSQL command line (psql):

```bash
psql -U postgres
```

Create the database:

```sql
CREATE DATABASE tax_app_db;
\q
```

Verify connection:

```bash
psql -U postgres -d tax_app_db
```

## Part 2: Backend Setup

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

Expected packages installed:
- express, pg, dotenv, cors, helmet
- jsonwebtoken, bcrypt
- axios (for Finch API calls)

### Step 2: Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:your-password@localhost:5432/tax_app_db

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Encryption Key (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

# Finch API (get from developer.tryfinch.com)
FINCH_CLIENT_ID=your-finch-client-id
FINCH_CLIENT_SECRET=your-finch-client-secret
FINCH_REDIRECT_URI=http://localhost:3000/integrations/finch/callback
FINCH_SANDBOX_MODE=true

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Generate Encryption Key:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 3: Run Migrations

Create all database tables:

```bash
npm run migrate
```

Expected output:
```
🔄 Running database migrations...
📄 Executing: 001_create_cdm_schema.sql
✅ Migration completed successfully!

📊 Tables created:
   - taxpayers
   - businesses
   - connections
   - employees
   - pay_runs
   - pay_run_details
   - w2_forms
   - accounts
   - transactions
   - retirement_plans
   - contributions
   - tax_documents
   - tax_returns
   - audit_logs
   - sync_jobs
```

### Step 4: Seed Test Data

Populate database with test data:

```bash
npm run seed
```

Expected output:
```
🌱 Seeding test data...

👤 Creating taxpayers...
   ✅ Created 3 taxpayers
🏢 Creating businesses...
   ✅ Created 2 businesses
🔗 Creating Finch connections...
   ✅ Created 1 connections
👥 Creating employees...
   ✅ Created 3 employees
💰 Creating pay runs...
   ✅ Created 3 pay runs
📊 Creating pay run details...
   ✅ Created 6 pay run details
📄 Creating W-2 forms...
   ✅ Created 3 W-2 forms

✅ Test data seeding completed successfully!
```

### Step 5: Start Backend Server

**Development mode (with auto-reload):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

Expected output:
```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         Tax Filing System - Backend API Server            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

🚀 Server running on: http://localhost:3001
🌍 Environment: development
📊 Health check: http://localhost:3001/health
🔐 API endpoints: http://localhost:3001/api/v1

Ready to accept connections...
```

### Step 6: Test Backend

Open a new terminal and test the health endpoint:

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-20T10:00:00.000Z",
  "uptime": 5.234,
  "environment": "development"
}
```

Test login:

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"taxpayer@tax.com","password":"taxpayer123"}'
```

## Part 3: Frontend Setup

### Step 1: Install Dependencies

The React frontend is already configured in `tax-app-frontend/`.

```bash
cd tax-app-frontend
npm install
```

### Step 2: Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_BASE_URL=http://localhost:3001/api/v1
VITE_ENV=development
```

### Step 3: Add IntegrationHub to App

Edit `tax-app-frontend/src/App.tsx` to add the IntegrationHub route:

```typescript
import IntegrationHub from './components/IntegrationHub';
import FinchCallback from './components/FinchCallback';

// In your routes:
<Route path="/integrations" element={<IntegrationHub />} />
<Route path="/integrations/finch/callback" element={<FinchCallback />} />
```

### Step 4: Start Frontend

```bash
npm run dev
```

Expected output:
```
VITE v5.0.0  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 5: Test Frontend

1. Open [http://localhost:5173](http://localhost:5173)
2. Login with test credentials:
   - Email: `taxpayer@tax.com`
   - Password: `taxpayer123`
3. Navigate to Integrations page
4. Click "Connect with Finch"

## Part 4: Finch Integration Setup

### Step 1: Create Finch Developer Account

1. Go to [developer.tryfinch.com](https://developer.tryfinch.com)
2. Sign up for a developer account
3. Create a new application

### Step 2: Configure Application

In the Finch Dashboard:

1. **Application Name**: Tax Filing System
2. **Redirect URI**: `http://localhost:3000/integrations/finch/callback`
3. **Products**: Select all (Company, Directory, Individual, Employment, Payment, Pay Statement)
4. **Sandbox Mode**: Enabled

### Step 3: Get API Credentials

Copy from Finch Dashboard:
- **Client ID**: `finch_client_xxxxx`
- **Client Secret**: `finch_secret_xxxxx`

Update `backend/.env`:

```env
FINCH_CLIENT_ID=finch_client_xxxxx
FINCH_CLIENT_SECRET=finch_secret_xxxxx
```

Restart backend server:

```bash
npm run dev
```

### Step 4: Test OAuth Flow

1. In frontend, click "Connect with Finch"
2. You'll be redirected to Finch Connect
3. In Sandbox mode, use test credentials:
   - Provider: **Gusto**
   - Username: `largeco`
   - Password: (any password works in sandbox)
4. Grant permissions
5. You'll be redirected back to your app
6. Connection should appear in IntegrationHub

## Part 5: Verification

### Test Complete Flow

1. **Login to Frontend**
   - URL: http://localhost:5173
   - Email: taxpayer@tax.com
   - Password: taxpayer123

2. **Navigate to Integrations**
   - Click "Integrations" in navigation
   - Should see IntegrationHub with "Connect with Finch" button

3. **Connect Finch**
   - Click "Connect with Finch"
   - Redirects to Finch (sandbox)
   - Login with test credentials
   - Grant permissions
   - Redirects back to your app

4. **Verify Connection**
   - Should see "Gusto" connection in Active Connections
   - Status should be "active"
   - Click "Sync Now" to fetch payroll data

5. **Check Database**
   ```bash
   psql -U postgres -d tax_app_db
   SELECT * FROM connections;
   SELECT * FROM employees;
   ```

## Troubleshooting

### Backend Won't Start

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
1. Ensure PostgreSQL is running
2. Check DATABASE_URL in `.env`
3. Test connection: `psql -U postgres -d tax_app_db`

### Migration Fails

**Error:** `relation "taxpayers" already exists`

**Solution:**
```bash
psql -U postgres -d tax_app_db
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
\q
npm run migrate
```

### Finch OAuth Fails

**Error:** "Invalid redirect URI"

**Solution:**
1. Check FINCH_REDIRECT_URI in backend `.env`
2. Must match Finch Dashboard exactly
3. Use `http://localhost:3000` (not `localhost:5173`)

### CORS Errors in Browser

**Error:** "Access-Control-Allow-Origin"

**Solution:**
1. Check ALLOWED_ORIGINS in backend `.env`
2. Must include frontend URL (e.g., `http://localhost:5173`)
3. Restart backend server

### Frontend Can't Connect to Backend

**Error:** "Network Error" or "Failed to fetch"

**Solution:**
1. Ensure backend is running on port 3001
2. Check VITE_API_BASE_URL in frontend `.env`
3. Try: `curl http://localhost:3001/health`

## Next Steps

1. **Customize UI**: Modify React components in `tax-app-frontend/src/`
2. **Add More Integrations**: QuickBooks, Plaid, etc.
3. **Implement Tax Forms**: Build tax calculation logic
4. **Add File Upload**: Implement S3 presigned URL uploads
5. **Deploy to Production**: Use AWS, Vercel, or similar

## Production Deployment

### Backend (AWS EC2 / ECS)

1. Set up PostgreSQL RDS instance
2. Update environment variables with production values
3. Deploy to EC2/ECS with Docker
4. Enable HTTPS with Load Balancer
5. Set up CloudWatch logging

### Frontend (Vercel / Netlify)

1. Build production bundle: `npm run build`
2. Deploy `dist/` folder to Vercel/Netlify
3. Configure environment variables
4. Set up custom domain with HTTPS

### Database (AWS RDS)

1. Create PostgreSQL RDS instance
2. Run migrations on production database
3. Enable automated backups
4. Set up read replicas for scaling

## Security Checklist

- [ ] Use strong JWT_SECRET and ENCRYPTION_KEY
- [ ] Enable HTTPS only (no HTTP)
- [ ] Use httpOnly cookies for tokens
- [ ] Implement CSRF protection
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
- [ ] Regular security audits
- [ ] Keep dependencies updated

## Support

For questions or issues:
- Backend API: See `backend/README.md`
- Frontend: See `tax-app-frontend/README.md`
- Database Schema: See `backend/migrations/001_create_cdm_schema.sql`

---

**You're all set! 🎉**

Your Tax Filing System is now running with:
- ✅ Backend API on http://localhost:3001
- ✅ Frontend on http://localhost:5173
- ✅ PostgreSQL database with test data
- ✅ Finch OAuth integration ready
