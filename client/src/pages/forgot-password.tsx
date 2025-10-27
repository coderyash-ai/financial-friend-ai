import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendOtp } from "../firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Phone } from "lucide-react";
import logoPath from "../assets/logo.png";

export default function ForgotPassword() {
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{phoneNumber?: string; general?: string}>({});
  const navigate = useNavigate();

  const validatePhoneNumber = (phone: string, country: string): boolean => {
    // Remove all non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if phone number is valid length (10 digits for India)
    if (country === "+91" && cleanPhone.length !== 10) {
      return false;
    }
    
    return cleanPhone.length >= 10 && cleanPhone.length <= 15;
  };

  const sendOtpToPhone = async () => {
    setErrors({});
    
    // Client-side validation
    const newErrors: {phoneNumber?: string; general?: string} = {};
    
    if (!phoneNumber) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (!validatePhoneNumber(phoneNumber, countryCode)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Format phone number properly
    const cleanPhoneNumber = phoneNumber.replace(/[^\d]/g, '');
    const fullPhoneNumber = countryCode + cleanPhoneNumber;
    
    console.log("Sending OTP to:", fullPhoneNumber);
    setLoading(true);
    
    try {
      // Send OTP using Twilio
      const result = await sendOtp(fullPhoneNumber);
      
      if (result.success) {
        console.log("OTP sent successfully via Twilio");
        
        // Store phone number for verification page
        localStorage.setItem("phoneNumber", fullPhoneNumber);
        localStorage.setItem("otpSent", "true");
        
        navigate("/otp-verification");
      } else {
        console.error("Failed to send OTP:", result.message);
        setErrors({ general: result.message || "Failed to send OTP. Please try again." });
      }
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      setErrors({ general: "Network error. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFDACC] flex items-center justify-center p-4">
      <div className="flip-card">
        <div className="flip-card-inner">
          <div className="flip-card-front">
            <Card className="w-full max-w-md mx-auto shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <img 
                    src={logoPath} 
                    alt="Financial Friend Logo" 
                    className="h-16 w-auto"
                  />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
                  Forgot Password
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Enter your phone number to receive an OTP for password recovery
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="inline w-4 h-4 mr-2" />
                      Phone Number
                    </label>
                    <div className="flex space-x-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      >
                        <option value="+91">🇮🇳 +91</option>
                        <option value="+1">🇺🇸 +1</option>
                        <option value="+44">🇬🇧 +44</option>
                        <option value="+61">🇦🇺 +61</option>
                      </select>
                      <Input
                        type="tel"
                        placeholder="Enter 10-digit phone number"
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

                  {errors.general && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-3">
                      <p className="text-red-700 text-sm">{errors.general}</p>
                    </div>
                  )}

                  <Button
                    onClick={sendOtpToPhone}
                    disabled={loading}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
                  >
                    {loading ? "Sending OTP..." : "Send OTP"}
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => navigate("/")}
                    className="w-full flex items-center justify-center text-gray-600 hover:text-gray-800"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Sign In
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}