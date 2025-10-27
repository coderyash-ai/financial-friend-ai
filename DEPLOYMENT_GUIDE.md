# Financial Friend AI - Deployment Guide

## Overview
This guide helps you deploy the Financial Friend AI application without connectivity issues.

## Quick Start

### 1. Environment Setup
First, ensure your `.env` file is properly configured:

```bash
# Copy the example file
cp .env.example .env

# Edit the .env file with your actual API keys
```

### 2. Firebase Configuration
The Firebase configuration is automatically loaded from environment variables with fallback values:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_MEASUREMENT_ID=
```

### 3. Port Configuration
The application is configured to work on the following ports:
- **Backend Server**: Port 5000
- **Frontend Development**: Port 4000 (proxied to backend)
- **Production**: Single port 5000 (serves both frontend and backend)

## Deployment Options

### Option 1: Replit Development (Recommended)
```bash
npm run dev
```
- Runs both frontend and backend on port 5000
- Vite dev server proxies API requests to Express backend
- No connectivity issues in development

### Option 2: Firebase Hosting
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Build the project
npm run build

# Deploy to Firebase
firebase deploy
```

### Option 3: Standalone Deployment
For downloading and running locally:

1. **Install dependencies**:
```bash
npm install
```

2. **Build the project**:
```bash
npm run build
```

3. **Run production server**:
```bash
npm start
```

## Troubleshooting

### Firebase Auth Issues
If you see "Firebase: Error (auth/invalid-api-key)":
1. Check your `.env` file has the correct Firebase configuration
2. Verify your Firebase project is active
3. Make sure API keys are not expired

### Port Conflicts
If port 5000 is already in use:
1. Change the PORT environment variable in `.env`
2. Update the port in `server/index.ts` if needed
3. Restart the development server

### API Connectivity Issues
The application includes fallback mechanisms:
- API requests automatically detect production vs development
- Error handling for network failures
- Graceful degradation when AI service is unavailable

## File Structure for Deployment

```
project/
├── .env                    # Environment variables
├── server.js              # Standalone server (CommonJS)
├── functions/             # Firebase functions (if using Firebase)
├── dist/                  # Built application
├── client/                # React frontend
└── server/                # Express backend
```

## Environment Variables

Required variables:
- `VITE_FIREBASE_API_KEY` - Firebase API key
- `VITE_FIREBASE_APP_ID` - Firebase App ID
- `VITE_FIREBASE_PROJECT_ID` - Firebase Project ID
- `MISTRAL_API_KEY` - Mistral AI API key (optional)

## Production Checklist

- [ ] `.env` file configured with real API keys
- [ ] Firebase project settings verified
- [ ] Build process completes without errors
- [ ] Static files served correctly
- [ ] API endpoints respond properly
- [ ] Authentication flow works
- [ ] Chat functionality operational

## Support

For issues with deployment, check:
1. Console logs for specific error messages
2. Network tab in browser dev tools
3. Server logs for backend errors
4. Firebase console for authentication issues

The application is designed to work offline-first with graceful degradation when external services are unavailable.