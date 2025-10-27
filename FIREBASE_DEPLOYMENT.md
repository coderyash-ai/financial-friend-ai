# Firebase Deployment Guide for Financial Friend AI

## Quick Deployment Steps

### 1. Prerequisites
- Firebase CLI installed globally: `npm install -g firebase-tools`
- Firebase project created at https://console.firebase.google.com/
- Environment variables configured

### 2. Set Environment Variables for Firebase Functions
Run these commands to configure your environment variables:

```bash
# Twilio Configuration
firebase functions:config:set twilio.account_sid="your_twilio_sid"
firebase functions:config:set twilio.auth_token="your_twilio_token" 
firebase functions:config:set twilio.verify_service_sid="your_verify_service_sid"

# Google AI Configuration  
firebase functions:config:set google.api_key="your_google_api_key"

# Supabase Configuration
firebase functions:config:set supabase.url="your_supabase_url"
firebase functions:config:set supabase.anon_key="your_supabase_anon_key"

# Database Configuration
firebase functions:config:set database.url="your_postgresql_connection_string"
```

### 3. Deploy Using the Script
```bash
# Make the script executable (if not already)
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

### 4. Manual Deployment (Alternative)
If you prefer manual steps:

```bash
# 1. Install Functions dependencies
cd functions
npm install
cd ..

# 2. Build React frontend
npm run build

# 3. Prepare build directory
mkdir -p dist_temp
cp -r dist/public/* dist_temp/
rm -rf dist
mv dist_temp dist

# 4. Deploy to Firebase
firebase deploy
```

## Post-Deployment Configuration

### Frontend API Endpoint Update
After deployment, update your React app's API calls to point to your Firebase Functions:

1. Your API will be available at: `https://your-region-your-project.cloudfunctions.net/api`
2. Update any hardcoded localhost URLs in your frontend code
3. The Firebase hosting rewrites in `firebase.json` handle `/api/**` routes automatically

### Environment Configuration
Your functions will access environment variables like this:
```typescript
const config = functions.config();
const twilioSid = config.twilio.account_sid;
const googleApiKey = config.google.api_key;
```

## Production URLs
After successful deployment:
- **Frontend**: `https://financialfriendai-d3168.web.app`
- **API**: `https://your-region-your-project.cloudfunctions.net/api`
- **Health Check**: `https://your-region-your-project.cloudfunctions.net/healthCheck`

## Troubleshooting

### Common Issues:
1. **Build fails**: Ensure all dependencies are installed with `npm install`
2. **Functions deploy fails**: Check that environment variables are set correctly
3. **API calls fail**: Verify CORS configuration and function permissions
4. **Database connection issues**: Ensure DATABASE_URL is properly configured

### Debug Commands:
```bash
# View function logs
firebase functions:log

# Test functions locally
firebase emulators:start --only functions

# Check configuration
firebase functions:config:get
```

## Security Notes
- Never commit your actual environment variables to git
- Use Firebase Functions environment configuration for production secrets
- Review Firebase security rules for any database integrations