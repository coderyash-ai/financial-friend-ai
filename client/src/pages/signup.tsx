import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { sendOtp, authService, registerUser } from "../firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import logoPath from "../assets/logo.png";

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{fullName?: string; email?: string; password?: string; phoneNumber?: string; otp?: string; general?: string}>({});
  const navigate = useNavigate();

  const validatePhoneNumber = (phone: string, country: string): boolean => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (country === "+91" && cleanPhone.length !== 10) {
      return false;
    }
    return cleanPhone.length >= 10 && cleanPhone.length <= 15;
  };

  const sendOtpToPhone = async () => {
    setErrors({});
    
    // Client-side validation
    const newErrors: any = {};
    
    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    if (!phoneNumber) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!validatePhoneNumber(phoneNumber, countryCode)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    
    // Format phone number
    const cleanPhoneNumber = phoneNumber.replace(/[^\d]/g, '');
    const fullPhoneNumber = countryCode + cleanPhoneNumber;
    
    try {
      console.log("Sending OTP to:", fullPhoneNumber);
      
      const result = await sendOtp(fullPhoneNumber);
      
      if (result.success) {
        console.log("OTP sent successfully via Twilio");
        setShowOtpInput(true);
      } else {
        console.error("Failed to send OTP:", result.message);
        
        if (result.isTrialAccount) {
          // Special handling for trial account limitations
          setErrors({ 
            general: `SMS verification is temporarily unavailable due to trial account limitations.

Please verify your phone number at twilio.com/console/phone-numbers/verified and try again.` 
          });
        } else {
          setErrors({ general: result.message || "Failed to send OTP. Please try again." });
        }
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      setErrors({ general: "Network error. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setErrors({ otp: "Please enter the complete 6-digit OTP" });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const cleanPhoneNumber = phoneNumber.replace(/[^\d]/g, '');
      const fullPhoneNumber = countryCode + cleanPhoneNumber;
      
      console.log("Verifying OTP for:", fullPhoneNumber);
      
      // Import verifyOtp function
      const { verifyOtp: verifyOtpAPI } = await import("../firebase");
      const result = await verifyOtpAPI(fullPhoneNumber, otp);
      
      if (result.success && result.valid) {
        console.log("OTP verified successfully");
        
        try {
          // Create user account in database
          console.log("Creating user account...");
          const registrationResult = await registerUser({
            email,
            password,
            fullName,
            phoneNumber: fullPhoneNumber
          });

          if (registrationResult.success && registrationResult.user) {
            console.log("Account created successfully:", registrationResult.user);
            authService.login(email, registrationResult.user);
            navigate("/home");
          } else {
            console.error("Account creation failed:", registrationResult.error);
            setErrors({ 
              general: registrationResult.error || "Failed to create account. Please try again." 
            });
          }
        } catch (accountError: any) {
          console.error("Account creation error:", accountError);
          setErrors({ 
            general: "Failed to create account. Please try again." 
          });
        }
      } else {
        console.error("OTP verification failed:", result.message);
        setErrors({ otp: result.message || "Invalid OTP code. Please check and try again." });
      }
    } catch (error: any) {
      console.error("OTP verification error:", error);
      setErrors({ otp: "Network error. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex split-screen flip-container">
      {/* Left Side - Sign Up Form */}
      <div className="w-1/2 split-panel bg-white flex items-center justify-center p-8 flip-card">
        <div className="page-transition w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Sign Up</h1>
            <p className="text-gray-600">Create your Financial Friend account</p>
          </div>

          {/* General Error Message */}
          {errors.general && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-4 py-3 mb-4 rounded-r">
              <div className="text-sm">
                <div className="font-medium mb-2">SMS Verification Issue</div>
                <p className="whitespace-pre-line">{errors.general}</p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {!showOtpInput ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  {errors.fullName && (
                    <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pr-10 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="+91">🇮🇳 +91</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+61">🇦🇺 +61</option>
                    </select>
                    <Input
                      type="tel"
                      placeholder="Enter phone number"
                      value={phoneNumber}
                      onChange={(e) => {
                        // Only allow numeric characters
                        const numericValue = e.target.value.replace(/[^0-9]/g, '');
                        setPhoneNumber(numericValue);
                      }}
                      className="flex-1 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      maxLength={10}
                    />
                  </div>
                  {errors.phoneNumber && (
                    <p className="text-red-500 text-sm mt-1">{errors.phoneNumber}</p>
                  )}
                </div>

                <Button
                  onClick={sendOtpToPhone}
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-md transition duration-200"
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                </Button>


              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter OTP
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    className="text-center text-lg tracking-widest focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                  {errors.otp && (
                    <p className="text-red-500 text-sm mt-1">{errors.otp}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-1">
                    Sent to {countryCode} {phoneNumber}
                  </p>
                </div>

                <Button
                  onClick={verifyOtp}
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-md transition duration-200"
                >
                  {loading ? "Verifying..." : "Verify & Create Account"}
                </Button>

                <Button
                  variant="ghost"
                  onClick={() => setShowOtpInput(false)}
                  className="w-full text-gray-600 hover:text-gray-800"
                >
                  Back to Phone Number
                </Button>
              </>
            )}

            <div className="mt-6 text-center">
              <p className="text-gray-600">
                Already have an account?{" "}
                <Link to="/login" className="text-red-600 hover:text-red-700 font-medium">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="w-1/2 split-panel bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center p-8">
        <div className="text-center text-white max-w-md">
          <img 
            src={logoPath} 
            alt="Financial Friend Logo" 
            className="h-24 w-auto mx-auto mb-6 filter brightness-0 invert"
          />
          <h2 className="text-3xl font-bold mb-4">
            Your Financial Journey Starts Here
          </h2>
          <p className="text-lg text-red-100">
            Get personalized financial guidance, smart investment advice, and comprehensive tax support.
          </p>
        </div>
      </div>
    </div>
  );
}