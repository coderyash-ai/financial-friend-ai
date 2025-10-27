import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { verifyOtp, authService } from "../firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Phone } from "lucide-react";
import logoPath from "../assets/logo.png";

export default function OtpVerification() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [errors, setErrors] = useState<{otp?: string; general?: string}>({});
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get stored phone number from localStorage
    const storedPhone = localStorage.getItem("phoneNumber");
    const otpSent = localStorage.getItem("otpSent");
    
    if (!storedPhone || !otpSent) {
      navigate("/forgot-password");
      return;
    }

    setPhoneNumber(storedPhone);

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate]);

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setErrors({ otp: "Please enter the complete 6-digit OTP" });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      console.log("Verifying OTP for:", phoneNumber);
      
      // Verify OTP using Twilio
      const result = await verifyOtp(phoneNumber, otp);
      
      if (result.success && result.valid) {
        console.log("OTP verified successfully");
        
        // Log in the user
        authService.login(phoneNumber);
        
        // Clean up localStorage
        localStorage.removeItem("phoneNumber");
        localStorage.removeItem("otpSent");
        
        // Navigate to home
        navigate("/home");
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

  const handleResendOtp = async () => {
    setCanResend(false);
    setTimeLeft(60);
    setErrors({});
    
    try {
      // Import sendOtp function
      const { sendOtp } = await import("../firebase");
      
      const result = await sendOtp(phoneNumber);
      
      if (result.success) {
        console.log("OTP resent successfully");
        
        // Restart countdown
        const timer = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              setCanResend(true);
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setErrors({ general: result.message || "Failed to resend OTP. Please try again." });
        setCanResend(true);
        setTimeLeft(0);
      }
    } catch (error: any) {
      console.error("Error resending OTP:", error);
      setErrors({ general: "Network error. Please try again." });
      setCanResend(true);
      setTimeLeft(0);
    }
  };

  const formatPhoneNumber = (phone: string) => {
    if (phone.startsWith("+91")) {
      return phone.replace("+91", "+91 ");
    }
    return phone;
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    if (errors.otp) {
      setErrors({});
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
                  Verify OTP
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Enter the 6-digit code sent to {formatPhoneNumber(phoneNumber)}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="inline w-4 h-4 mr-2" />
                      OTP Code
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={handleOtpChange}
                      maxLength={6}
                      className="text-center text-lg tracking-widest focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      autoComplete="one-time-code"
                    />
                    {errors.otp && (
                      <p className="text-red-500 text-sm mt-1">{errors.otp}</p>
                    )}
                  </div>

                  {errors.general && (
                    <div className="bg-red-50 border border-red-200 rounded-md p-3">
                      <p className="text-red-700 text-sm">{errors.general}</p>
                    </div>
                  )}

                  <Button
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-md transition duration-200"
                  >
                    {loading ? "Verifying..." : "Verify OTP"}
                  </Button>

                  <div className="text-center">
                    {canResend ? (
                      <Button
                        variant="ghost"
                        onClick={handleResendOtp}
                        className="text-red-600 hover:text-red-700"
                      >
                        Resend OTP
                      </Button>
                    ) : (
                      <p className="text-gray-500 text-sm">
                        Resend OTP in {timeLeft} seconds
                      </p>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    onClick={() => navigate("/forgot-password")}
                    className="w-full flex items-center justify-center text-gray-600 hover:text-gray-800"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Phone Number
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