# Tax Filing System

A modern full-stack tax filing and management application with role-based dashboards for taxpayers, business owners, tax professionals, and administrators.

## 🚀 Features

- **Multi-Role Dashboards**
  - Taxpayer Dashboard: W-2 income tracking, tax calculations, document management
  - Business Owner Dashboard: Payroll management, employee tracking, tax filings
  - Tax Professional Dashboard: Client management, bulk processing, AI assistant
  - Admin Dashboard: System monitoring, user management, integration health

- **Real-Time Integrations**
  - Finch API integration for automated payroll data sync
  - QuickBooks, Gusto, ADP connectors
  - Automated W-2 form generation

- **Secure Authentication**
  - JWT token-based authentication
  - Role-based access control (RBAC)
  - Encrypted sensitive data storage

- **Modern Tech Stack**
  - React 18 frontend with Tailwind CSS
  - Express.js backend with Node.js
  - PostgreSQL database (Neon Cloud)
  - RESTful API architecture

## 📋 Prerequisites

- Node.js v18 or higher
- npm or yarn
- PostgreSQL database (or Neon Cloud account)
- Git

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "TAX APP"
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your database credentials and secrets
```

### 3. Frontend Setup

```bash
cd tax-app-frontend
npm install

# Create .env file (optional - for custom API URL)
cp .env.example .env
```

### 4. Database Setup

```bash
cd backend

# Run migrations
npm run migrate

# Seed test data (optional)
npm run seed
```

## 🚀 Running the Application

### Option 1: Single Server (Recommended for Production)

The backend serves both the API and the static frontend files:

```bash
# Build frontend
cd tax-app-frontend
npm run build

# Start backend server
cd ../backend
npm start
```

Visit: http://localhost:3001

### Option 2: Development Mode (Two Servers)

Run frontend and backend separately:

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd tax-app-frontend
npm run dev
```

- Frontend: http://localhost:3000 or http://localhost:5173
- Backend API: http://localhost:3001

## 👤 Default Users

```
Admin:
  Email: admin@tax.com
  Password: admin123

Tax Professional:
  Email: preparer@tax.com
  Password: preparer123

Taxpayer:
  Email: taxpayer@tax.com
  Password: taxpayer123
```

## 📁 Project Structure

```
TAX APP/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth, CORS, logging
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helpers
│   ├── migrations/         # Database migrations
│   └── scripts/            # Utility scripts
│
├── tax-app-frontend/       # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   └── pages/          # Page components
│   └── dist/               # Production build
│
└── docs/                   # Documentation
```

## 🔧 Environment Variables

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Authentication
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# Server
PORT=3001
NODE_ENV=production

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Finch Integration
FINCH_CLIENT_ID=your-finch-client-id
FINCH_CLIENT_SECRET=your-finch-client-secret
FINCH_REDIRECT_URI=http://localhost:3001/api/v1/integrations/finch/callback
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001
```

## 🌐 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/profile` - Get user profile

### Dashboard
- `GET /api/v1/dashboard/taxpayer` - Taxpayer dashboard data
- `GET /api/v1/dashboard/business` - Business dashboard data
- `GET /api/v1/dashboard/tax-professional` - Tax pro dashboard data
- `GET /api/v1/dashboard/admin` - Admin dashboard data

### Integrations
- `GET /api/v1/integrations/finch/auth` - Start Finch OAuth
- `GET /api/v1/integrations/finch/callback` - Finch OAuth callback
- `POST /api/v1/integrations/finch/sync` - Sync Finch data

## 🔒 Security Features

- Helmet.js security headers
- CORS protection
- Rate limiting
- JWT authentication
- Encrypted database connections (SSL)
- Input validation and sanitization

## 📊 Database Schema

The application uses a PostgreSQL database with the following main tables:

- `taxpayers` - User accounts and taxpayer information
- `businesses` - Business entities
- `employees` - Employee records
- `w2_forms` - W-2 tax forms
- `connections` - Third-party integrations
- `pay_runs` - Payroll run records

See `backend/migrations/` for detailed schema.

## 🚢 Deployment

### Vercel Deployment

The project includes `vercel.json` for easy Vercel deployment:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Variables

Make sure to set all environment variables in your deployment platform:
- `DATABASE_URL`
- `JWT_SECRET`
- `FINCH_CLIENT_ID`
- `FINCH_CLIENT_SECRET`
- etc.

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd tax-app-frontend
npm test
```

## 📖 Documentation

- [System Overview](SYSTEM_OVERVIEW.md)
- [Backend Implementation](BACKEND_STATUS_REPORT.md)
- [Frontend-Backend Connection](FRONTEND_BACKEND_CONNECTION_GUIDE.md)
- [Database Seeder Report](DATABASE_SEEDER_REPORT.md)
- [Quick Start Guide](QUICK_START.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is proprietary software.

## 🆘 Support

For issues and questions:
- Create an issue in the GitHub repository
- Contact the development team

## 🎉 Acknowledgments

- Finch API for payroll integrations
- Neon for PostgreSQL database hosting
- React and Express.js communities
