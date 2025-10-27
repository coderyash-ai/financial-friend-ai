# Complete Firebase Deployment Guide - Financial Friend AI

## Prerequisites Setup

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Login to Firebase
```bash
firebase login
```
This will open your browser to authenticate with Google.

### 3. Verify Firebase Project
Make sure you're connected to the right project:
```bash
firebase projects:list
```

## Environment Configuration

### 4. Set Firebase Functions Environment Variables
Configure all your environment variables for production:

```bash
# Twilio Configuration (for SMS OTP)
firebase functions:config:set twilio.account_sid="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
firebase functions:config:set twilio.auth_token="your_auth_token_here"
firebase functions:config:set twilio.verify_service_sid="VAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Google AI Configuration (for chatbot)
firebase functions:config:set google.api_key="your_google_gemini_api_key"

# Supabase Configuration (for database)
firebase functions:config:set supabase.url="https://your-project.supabase.co"
firebase functions:config:set supabase.anon_key="your_supabase_anon_key"

# Database Configuration
firebase functions:config:set database.url="postgresql://user:password@host:port/database"
```

### 5. Verify Configuration
```bash
firebase functions:config:get
```

## Deployment Process

### 6. Install Functions Dependencies
```bash
cd functions
npm install
cd ..
```

### 7. Build Frontend
```bash
npm run build
```

### 8. Prepare Build Directory
**For Windows PowerShell:**
```powershell
if (Test-Path "dist_temp") { Remove-Item "dist_temp" -Recurse -Force }
if (Test-Path "dist\public") {
    New-Item -ItemType Directory -Force -Path "dist_temp"
    Copy-Item "dist\public\*" "dist_temp\" -Recurse -Force
    Remove-Item "dist" -Recurse -Force
    Rename-Item "dist_temp" "dist"
    Write-Host "Build prepared for Firebase"
}
```

**For Git Bash/Linux:**
```bash
rm -rf dist_temp
if [ -d "dist/public" ]; then
  mkdir dist_temp
  cp -r dist/public/* dist_temp/
  rm -rf dist
  mv dist_temp dist
fi
```

### 9. Deploy to Firebase
```bash
firebase deploy
```

## Alternative: Use Deployment Scripts

### Option A: Windows PowerShell Script
```powershell
.\deploy.ps1
```

### Option B: Windows Batch File
```cmd
deploy.bat
```

### Option C: Bash Script (Git Bash)
```bash
./deploy.sh
```

## Post-Deployment Steps

### 10. Verify Deployment
After deployment, you'll get URLs like:
- **Frontend**: `https://financialfriendai-d3168.web.app`
- **API Functions**: `https://us-central1-your-project.cloudfunctions.net/api`

### 11. Test Your Application
1. Visit your frontend URL
2. Test user registration with phone verification
3. Test AI chat functionality
4. Verify all features work

### 12. Update Frontend API Endpoints (if needed)
If your frontend has hardcoded localhost URLs, update them to use your Firebase Functions URLs.

## Troubleshooting

### Common Issues and Solutions:

1. **"firebase command not found"**
   ```bash
   npm install -g firebase-tools
   ```

2. **Build directory not found**
   ```bash
   npm run build
   ```

3. **Functions deployment fails**
   - Check environment variables are set
   - Verify functions/package.json dependencies

4. **CORS errors**
   - Firebase Functions handle CORS automatically
   - Check your API routes

5. **Database connection issues**
   - Verify DATABASE_URL is correct
   - Check if your database allows connections from Firebase

### Debug Commands:
```bash
# View function logs
firebase functions:log

# Test functions locally
firebase emulators:start

# Check current project
firebase use

# Switch project if needed
firebase use your-project-id
```

## Production URLs
After successful deployment:
- **Main App**: `https://financialfriendai-d3168.web.app`
- **API Health Check**: `https://us-central1-your-project.cloudfunctions.net/healthCheck`
- **Chat API**: `https://us-central1-your-project.cloudfunctions.net/api/chat`
- **Auth API**: `https://us-central1-your-project.cloudfunctions.net/api/auth/login`

## Security Checklist
- Environment variables configured (not in code)
- Database credentials secure
- API keys properly set
- CORS configured correctly
- Firebase security rules reviewed

Your Financial Friend AI application will be fully deployed and accessible worldwide!