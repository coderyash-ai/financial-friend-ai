import twilio from 'twilio';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Twilio configuration
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

const hasCredentials = TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER;

if (!hasCredentials) {
  console.error('❌ Missing Twilio credentials in environment variables');
  console.error('Required: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER');
} else {
  console.log('✅ Twilio credentials loaded successfully');
}

// Initialize Twilio client only if credentials are available
let twilioClient: any = null;
if (hasCredentials) {
  twilioClient = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
}

export interface OtpResponse {
  success: boolean;
  message: string;
  sid?: string;
  isTrialAccount?: boolean;
}

export interface VerifyResponse {
  success: boolean;
  message: string;
  valid?: boolean;
}

class TwilioOtpService {
  private verificationService: any;

  constructor() {
    this.initializeVerifyService();
  }

  private async initializeVerifyService() {
    if (!twilioClient) {
      console.log('⚠️ Twilio client not available - credentials missing');
      return;
    }
    
    try {
      // Create a Twilio Verify service if not exists
      const services = await twilioClient.verify.v2.services.list();
      let service = services.find((s: any) => s.friendlyName === 'Financial Friend OTP');
      
      if (!service) {
        console.log('Creating new Twilio Verify service...');
        service = await twilioClient.verify.v2.services.create({
          friendlyName: 'Financial Friend OTP'
        });
        console.log('✅ Twilio Verify service created:', service.sid);
      } else {
        console.log('✅ Using existing Twilio Verify service:', service.sid);
      }
      
      this.verificationService = service;
    } catch (error) {
      console.error('❌ Error initializing Twilio Verify service:', error);
    }
  }

  /**
   * Send OTP to phone number using Twilio Verify
   */
  async sendOtp(phoneNumber: string): Promise<OtpResponse> {
    if (!twilioClient) {
      return {
        success: false,
        message: 'Twilio service is not configured. Please contact support.'
      };
    }

    try {
      if (!this.verificationService) {
        await this.initializeVerifyService();
      }

      if (!this.verificationService) {
        throw new Error('Verify service not initialized');
      }

      // Format phone number (ensure it starts with country code)
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      console.log(`Sending OTP to ${formattedPhone}...`);
      
      const verification = await twilioClient.verify.v2
        .services(this.verificationService.sid)
        .verifications
        .create({
          to: formattedPhone,
          channel: 'sms'
        });

      console.log('✅ OTP sent successfully:', verification.sid);

      return {
        success: true,
        message: 'OTP sent successfully',
        sid: verification.sid
      };

    } catch (error: any) {
      console.error('❌ Error sending OTP:', error);
      
      let message = 'Failed to send OTP. Please try again.';
      
      if (error.code === 20003) {
        message = 'Authentication failed. Please contact support.';
      } else if (error.code === 21211) {
        message = 'Invalid phone number. Please check and try again.';
      } else if (error.code === 21608) {
        message = 'This phone number needs to be verified first. Please verify your number at twilio.com/console/phone-numbers/verified or use the demo login.';
      } else if (error.message) {
        message = error.message;
      }

      return {
        success: false,
        message,
        isTrialAccount: error.code === 21608
      };
    }
  }

  /**
   * Verify OTP using Twilio Verify
   */
  async verifyOtp(phoneNumber: string, code: string): Promise<VerifyResponse> {
    if (!twilioClient) {
      return {
        success: false,
        message: 'Twilio service is not configured. Please contact support.',
        valid: false
      };
    }

    try {
      if (!this.verificationService) {
        await this.initializeVerifyService();
      }

      if (!this.verificationService) {
        throw new Error('Verify service not initialized');
      }

      // Format phone number
      const formattedPhone = this.formatPhoneNumber(phoneNumber);
      
      console.log(`Verifying OTP for ${formattedPhone}...`);
      
      const verificationCheck = await twilioClient.verify.v2
        .services(this.verificationService.sid)
        .verificationChecks
        .create({
          to: formattedPhone,
          code: code
        });

      const isValid = verificationCheck.status === 'approved';
      
      console.log(`✅ OTP verification result: ${isValid ? 'VALID' : 'INVALID'}`);

      return {
        success: true,
        message: isValid ? 'OTP verified successfully' : 'Invalid OTP code',
        valid: isValid
      };

    } catch (error: any) {
      console.error('❌ Error verifying OTP:', error);
      
      let message = 'Failed to verify OTP. Please try again.';
      
      if (error.code === 20404) {
        message = 'OTP not found or expired. Please request a new one.';
      } else if (error.code === 20003) {
        message = 'Authentication failed. Please contact support.';
      } else if (error.message) {
        message = error.message;
      }

      return {
        success: false,
        message,
        valid: false
      };
    }
  }

  /**
   * Format phone number with country code
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove all non-digit characters
    let cleaned = phoneNumber.replace(/\D/g, '');
    
    // If phone number doesn't start with country code, add +91 (India)
    if (!cleaned.startsWith('91') && cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    
    // Add + prefix
    return '+' + cleaned;
  }

  /**
   * Get service information
   */
  getServiceInfo() {
    return {
      serviceSid: this.verificationService?.sid || null,
      serviceName: this.verificationService?.friendlyName || null
    };
  }
}

// Export singleton instance
export const twilioOtpService = new TwilioOtpService();