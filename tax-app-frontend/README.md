# Tax Filing System - Frontend

A modern, secure, and scalable web application for tax filing and document management built with React, TypeScript, and Vite.

## Features

### Core MVP Features
- **Secure Authentication**: JWT-based authentication with role-based access control
- **File Upload**: Drag-and-drop file upload with presigned URLs (simulated for demo)
- **Upload Status Tracking**: Real-time tracking with polling mechanism
- **Role-Based Access**: Admin, Preparer, and Taxpayer roles with different permissions
- **Admin Dashboard**: User and upload management for administrators

### Technical Highlights
- **Security-First Design**: Input validation, HTTPS-ready, CORS support
- **Observability**: Correlation IDs, structured logging, metrics collection
- **Error Handling**: Error boundaries, toast notifications, user-friendly messages
- **Accessibility**: WCAG 2.1 AA compliant components
- **Performance**: Code splitting, lazy loading, optimized bundles

## Prerequisites

- Node.js 18+ and npm/yarn
- Modern web browser

## Getting Started

### 1. Install Dependencies

```bash
cd tax-app-frontend
npm install
# or
yarn install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` if you want to connect to a real backend (optional for demo):

```env
VITE_API_BASE_URL=https://your-api-domain.com/api/v1
```

**Note**: By default, the app uses mock localStorage-based services for demonstration.

### 3. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for Production

```bash
npm run build
# or
yarn build
```

The production-ready files will be in the `dist/` directory.

### 5. Preview Production Build

```bash
npm run preview
# or
yarn preview
```

## Demo Accounts

The application comes with pre-configured demo accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@tax.com | admin123 | Administrator |
| preparer@tax.com | preparer123 | Tax Preparer |
| taxpayer@tax.com | taxpayer123 | Individual Taxpayer |

## Project Structure

```
tax-app-frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── ErrorBoundary.tsx
│   │   ├── FileUploader.tsx
│   │   ├── Header.tsx
│   │   ├── Loading.tsx
│   │   ├── PrivateRoute.tsx
│   │   ├── Toast.tsx
│   │   └── UploadProgress.tsx
│   ├── hooks/             # Custom React hooks
│   │   └── useToast.tsx
│   ├── pages/             # Page components
│   │   ├── Admin.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Register.tsx
│   │   ├── SignIn.tsx
│   │   ├── Status.tsx
│   │   └── Upload.tsx
│   ├── services/          # API and business logic
│   │   ├── api.ts         # Real API service (optional)
│   │   ├── mockAuth.ts    # Mock authentication
│   │   └── mockUpload.ts  # Mock upload service
│   ├── stores/            # Zustand state management
│   │   ├── authStore.ts
│   │   └── uploadStore.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/             # Utility functions
│   │   ├── correlation.ts # Request correlation IDs
│   │   ├── logger.ts      # Structured logging
│   │   └── metrics.ts     # Performance metrics
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Key Technologies

- **React 18**: UI library with hooks and concurrent features
- **TypeScript**: Type-safe development
- **Vite**: Lightning-fast build tool and dev server
- **React Router**: Client-side routing
- **Zustand**: Lightweight state management
- **Tailwind CSS**: Utility-first CSS framework

## Security Features

### Current Implementation (Demo)
- Client-side validation for file types and sizes
- Role-based route guards
- Secure password requirements (min 8 characters)
- Correlation IDs for request tracking
- Structured logging (no PII in logs)

### Production Recommendations
When integrating with a real backend:
- Use `httpOnly`, `Secure`, `SameSite=Strict` cookies for tokens
- Implement CSRF protection
- Add Content Security Policy (CSP) headers
- Enable rate limiting on auth endpoints
- Use presigned URLs for S3 uploads
- Implement proper session management
- Add MFA for admin accounts

## File Upload Flow

1. **Client-side Validation**: File type and size checked before upload
2. **Request Presigned URL**: Backend generates secure S3 upload URL
3. **Direct Upload to S3**: File uploaded directly to cloud storage
4. **Status Polling**: Frontend polls backend for processing status
5. **Completion Notification**: User notified when processing completes

## State Management

The app uses Zustand for global state management with two main stores:

- **authStore**: Authentication state, user profile, login/logout
- **uploadStore**: Upload progress, file validation, status tracking

## Testing

```bash
# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run E2E tests (requires setup)
npm run test:e2e
```

## Development Guidelines

### Code Style
- Use TypeScript for all new files
- Follow React best practices (hooks, functional components)
- Keep components small and focused
- Use semantic HTML for accessibility

### Accessibility
- All interactive elements are keyboard accessible
- ARIA labels on form inputs and buttons
- Color contrast meets WCAG 2.1 AA standards
- Screen reader friendly error messages

### Performance
- Lazy load routes and heavy components
- Optimize images and assets
- Use React.memo for expensive components
- Minimize bundle size

## Deployment

### Static Hosting (Recommended)
Deploy to any static hosting service:

```bash
npm run build
# Upload dist/ folder to:
# - Vercel
# - Netlify
# - AWS S3 + CloudFront
# - Azure Static Web Apps
```

### Docker (Optional)

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | Mock services |
| `VITE_ENV` | Environment (development/production) | development |

## Roadmap

### Phase 2 Features
- [ ] WebSocket for real-time status updates
- [ ] Resumable uploads for large files
- [ ] Bulk upload support
- [ ] Advanced filtering and search
- [ ] File preview functionality
- [ ] Audit log viewer
- [ ] Export reports (CSV, PDF)

### Phase 3 Features
- [ ] Multi-factor authentication (MFA)
- [ ] Single Sign-On (SSO) integration
- [ ] Advanced analytics dashboard
- [ ] Automated tax form generation
- [ ] E-signature integration
- [ ] Mobile responsive improvements

## Troubleshooting

### Common Issues

**Build fails with TypeScript errors**
```bash
npm run type-check
# Fix any type errors before building
```

**Dev server won't start**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Upload simulation not working**
- Check browser console for errors
- Verify localStorage is enabled
- Clear localStorage if corrupted

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For questions or issues:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ for secure and efficient tax filing**
