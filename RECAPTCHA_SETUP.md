# reCAPTCHA Configuration for Replit Domains

## Overview
This guide provides comprehensive instructions for configuring Google reCAPTCHA to work reliably with dynamic Replit domains and Firebase Phone Authentication.

## Current Configuration
- **Project**: `replit-466806` (Updated Firebase project)
- **Site Key**: ``
- **Secret Key**: `` (for server-side validation)
- **Type**: reCAPTCHA v2 (Checkbox)
- **Primary Domain**: Your current Replit domain

## Required Domains for reCAPTCHA Console

Add these domains to your Google reCAPTCHA console (without protocol or port):

### Essential Domains
```
localhost
127.0.0.1
```

### Replit Domains (Add all these patterns)
```
*.replit.dev
*.replit.app  
*.replit.co
552adee4-52f9-44b7-b0ad-5788482c1fb9-00-7rygn970lgx.sisko.replit.dev
```

### Important Domain Configuration Notes
⚠️ **Critical**: Add your current domain `552adee4-52f9-44b7-b0ad-5788482c1fb9-00-7rygn970lgx.sisko.replit.dev` to your Google reCAPTCHA console:

1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
2. Select your site key: `6LdqoowrAAAAACxnC20qm2IUoBKJR_edadr31ud4`
3. Add this exact domain (without https://)
4. Wait 5-10 minutes for changes to take effect

### How to Update reCAPTCHA Domains

1. Go to [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
2. Select your site key (from your reCAPTCHA project)
3. Click "Settings" 
4. In the "Domains" section, add each domain **without** `https://` or port numbers
5. Save changes
6. Wait 5-10 minutes for propagation

## Firebase Console Configuration

### Authentication Settings
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `replit-466806`
3. Navigate to **Authentication > Sign-in Method**
4. Enable **Phone** authentication
5. In **Authorized Domains**, add:
   ```
   localhost
   552adee4-52f9-44b7-b0ad-5788482c1fb9-00-7rygn970lgx.sisko.replit.dev
   replit-466806.firebaseapp.com
   ```

## Code Implementation Features

### Robust Domain Detection
```javascript
// Automatically detects Replit domains
const config = getRecaptchaConfig();
// Returns proper site key and domain info
```

### Script Loading Management
```javascript
// Pre-loads reCAPTCHA script on component mount
await loadRecaptchaScript();
// Handles script failures and retries
```

### Comprehensive Error Handling
- Domain validation warnings
- Site key authorization checks  
- Network timeout handling
- Detailed error logging for debugging

## Troubleshooting Common Issues

### "Invalid site key" Error
- **Cause**: Domain not added to reCAPTCHA console
- **Solution**: Add exact domain (without protocol) to allowed domains
- **Wait**: 5-10 minutes for changes to propagate

### "Failed to initialize reCAPTCHA" Error  
- **Cause**: Script loading issues or network problems
- **Solution**: Check internet connection, clear browser cache
- **Debug**: Check browser console for detailed error logs

### Dynamic Replit Domain Changes
- **Issue**: New deployment creates new domain  
- **Solution**: Use wildcard patterns (*.replit.dev) in reCAPTCHA console
- **Backup**: Add specific domain when wildcard doesn't work

## Browser Compatibility

### Supported Browsers
- Chrome 60+
- Firefox 55+  
- Safari 12+
- Edge 79+

### Required Browser Features
- JavaScript enabled
- Cookies enabled  
- Local storage enabled
- Third-party cookies allowed for Google domains

## Security Considerations

### Environment Variables
```bash
# New Firebase project configuration
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_RECAPTCHA_SITE_KEY=
```

### Domain Validation
- Code validates domains against known Replit patterns
- Warns when domain might not be configured
- Provides detailed debug information

## Testing Checklist

1. ✅ reCAPTCHA script loads successfully
2. ✅ Container element exists and is visible  
3. ✅ Site key is valid for current domain
4. ✅ Firebase Phone Auth integrates properly
5. ✅ Error handling works for all scenarios
6. ✅ Works across browser refreshes and navigation

## Debug Information

The application provides comprehensive debug logging:

```javascript
// Check browser console for:
- Domain detection results
- reCAPTCHA script loading status  
- Site key validation
- Container preparation
- Firebase integration status
```

## Support

If issues persist after following this guide:

1. Check browser console for specific error messages
2. Verify all domains are added to reCAPTCHA console
3. Confirm Firebase project settings
4. Test with different browsers/incognito mode
5. Contact support with debug logs from browser console

## Success Indicators

When properly configured, you should see:

```
✅ reCAPTCHA script pre-loaded successfully
✅ Debug info shows correct domain detection  
✅ RecaptchaVerifier created successfully
✅ reCAPTCHA rendered successfully
✅ OTP sent successfully!
```