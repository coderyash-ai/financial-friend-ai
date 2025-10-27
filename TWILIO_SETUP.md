# Twilio Trial Account Setup Guide

## Issue: Phone Number Verification for Trial Accounts

When using a Twilio trial account, you can only send SMS to verified phone numbers. This is a security feature to prevent spam.

### Error Message:
```
Phone number is not verified for trial account.
```

## Solutions:

### Option 1: Verify Your Phone Number (Recommended)

1. **Go to Twilio Console:**
   - Visit: https://console.twilio.com/us1/develop/phone-numbers/manage/verified
   - Log in with your Twilio account

2. **Add Your Phone Number:**
   - Click "Add a new number"
   - Enter your phone number with country code (e.g., +919352457294)
   - Verify the number via SMS

3. **Test the Application:**
   - Return to the signup page
   - Use your verified phone number
   - OTP will be sent successfully

### Option 2: Use Demo Login (Immediate Access)

For testing without phone verification:

1. **Email Login:**
   - Go to Login page
   - Use: `demo@example.com`
   - Password: `password`

### Option 3: Upgrade to Paid Twilio Account

1. **Add Payment Method:**
   - Go to Twilio Console > Billing
   - Add credit card or payment method
   - This removes trial account restrictions

2. **Benefits:**
   - Send SMS to any phone number
   - Higher rate limits
   - No verification required

## Technical Details

### Current Implementation:
- Uses Twilio Verify API for OTP generation
- Handles trial account errors gracefully
- Provides fallback authentication methods

### Error Codes:
- `21608`: Phone number not verified for trial account
- `21211`: Invalid phone number format
- `20003`: Authentication failed

## For Developers

The application automatically detects trial account limitations and provides appropriate error messages with solutions.

### Backend Error Handling:
```typescript
if (error.code === 21608) {
  message = 'This phone number needs to be verified first...';
  isTrialAccount = true;
}
```

### Frontend Response:
- Displays clear error message
- Offers demo login button
- Provides link to Twilio Console

## Need Help?

1. **Twilio Documentation:** https://www.twilio.com/docs/verify/quickstart
2. **Support:** https://support.twilio.com/
3. **Pricing:** https://www.twilio.com/pricing/verify

---

*Note: This is a standard Twilio trial account limitation and not an issue with the Financial Friend application.*