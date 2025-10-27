// Twilio OTP API client functions

interface OtpResponse {
  success: boolean;
  message: string;
  sid?: string;
  error?: string;
  isTrialAccount?: boolean;
}

interface VerifyOtpResponse {
  success: boolean;
  valid: boolean;
  message: string;
  error?: string;
}

// API base URL
const API_BASE = '';  // Since we're serving from the same domain

// Send OTP to phone number
export const sendOtp = async (phoneNumber: string): Promise<OtpResponse> => {
  try {
    const response = await fetch(`${API_BASE}/api/send-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phoneNumber }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        message: data.error || 'Failed to send OTP',
        error: data.error
      };
    }

    return data;
  } catch (error: any) {
    console.error('Send OTP error:', error);
    return {
      success: false,
      message: 'Network error. Please check your connection and try again.',
      error: error.message
    };
  }
};

// Verify OTP code
export const verifyOtp = async (phoneNumber: string, code: string): Promise<VerifyOtpResponse> => {
  try {
    const response = await fetch(`${API_BASE}/api/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phoneNumber, code }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        valid: false,
        message: data.error || 'Failed to verify OTP',
        error: data.error
      };
    }

    return data;
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return {
      success: false,
      valid: false,
      message: 'Network error. Please check your connection and try again.',
      error: error.message
    };
  }
};

// Simple authentication state management (localStorage-based)
// Authentication API client functions
interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    id?: number;
    email: string;
    fullName: string;
  };
  error?: string;
}

export const registerUser = async (userData: RegisterRequest): Promise<AuthResponse> => {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return response.json();
};

export const loginUser = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return response.json();
};

export const authService = {
  // Check if user is logged in
  isLoggedIn: (): boolean => {
    return localStorage.getItem("loggedIn") === "true";
  },

  // Log in user (after successful authentication)
  login: (identifier: string, userInfo?: any): void => {
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("userIdentifier", identifier);
    localStorage.setItem("loginTime", new Date().toISOString());
    
    if (userInfo) {
      localStorage.setItem("userInfo", JSON.stringify(userInfo));
    }
  },

  // Log out user
  logout: (): void => {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("userIdentifier");
    localStorage.removeItem("userInfo");
    localStorage.removeItem("loginTime");
    localStorage.removeItem("phoneNumber");
    localStorage.removeItem("confirmationResult");
  },

  // Get current user identifier (email or phone)
  getCurrentUserIdentifier: (): string | null => {
    return localStorage.getItem("userIdentifier");
  },

  // Get current user info
  getCurrentUserInfo: (): any | null => {
    const userInfo = localStorage.getItem("userInfo");
    return userInfo ? JSON.parse(userInfo) : null;
  },

  // Get login time
  getLoginTime: (): string | null => {
    return localStorage.getItem("loginTime");
  }
};