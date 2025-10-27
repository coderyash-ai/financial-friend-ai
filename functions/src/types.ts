// Firebase Functions types and environment access
import * as functions from "firebase-functions";

export const getConfig = () => {
  const config = functions.config();
  return {
    database: {
      url: config.database?.url || process.env.DATABASE_URL
    },
    twilio: {
      accountSid: config.twilio?.account_sid || process.env.TWILIO_ACCOUNT_SID,
      authToken: config.twilio?.auth_token || process.env.TWILIO_AUTH_TOKEN,
      verifyServiceSid: config.twilio?.verify_service_sid || process.env.TWILIO_VERIFY_SERVICE_SID
    },
    google: {
      apiKey: config.google?.api_key || process.env.GOOGLE_API_KEY
    },
    supabase: {
      url: config.supabase?.url || process.env.VITE_SUPABASE_URL,
      anonKey: config.supabase?.anon_key || process.env.VITE_SUPABASE_ANON_KEY
    }
  };
};