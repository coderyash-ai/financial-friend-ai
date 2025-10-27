import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authService, loginUser } from "../firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import logoPath from "../assets/logo.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{email?: string; password?: string; general?: string}>({});
  const navigate = useNavigate();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    // Client-side validation
    const newErrors: {email?: string; password?: string; general?: string} = {};
    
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

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    try {
      // Authenticate with backend API
      const result = await loginUser({ email, password });
      
      if (result.success && result.user) {
        console.log("Login successful:", result.user);
        authService.login(email, result.user);
        navigate("/home");
      } else {
        setErrors({ general: result.error || "Invalid email or password" });
      }
    } catch (error: any) {
      console.error("Error signing in:", error);
      setErrors({ general: "Network error. Please check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex split-screen flip-container">
      {/* Left Side - Sign In Form */}
      <div className="w-1/2 split-panel bg-white flex items-center justify-center p-8 flip-card">
        <div className="page-transition w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Sign in</h1>
          </div>

          {/* General Error Message - Embedded */}
          {errors.general && (
            <div className="bg-red-50 border-l-4 border-red-400 text-red-700 px-4 py-3 mb-4 rounded-r">
              <p className="text-sm font-medium">{errors.general}</p>
            </div>
          )}

          {/* Sign In Form */}
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className={`w-full bg-gray-100 border-0 rounded-md py-3 px-4 transition-all duration-200 ${
                  errors.email ? 'border-red-500 border-2 bg-red-50' : ''
                }`}
              />
              {errors.email && (
                <p className="text-red-600 text-sm mt-1 font-medium">{errors.email}</p>
              )}
            </div>

            <div>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className={`w-full bg-gray-100 border-0 rounded-md py-3 px-4 pr-12 transition-all duration-200 ${
                    errors.password ? 'border-red-500 border-2 bg-red-50' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-600 text-sm mt-1 font-medium">{errors.password}</p>
              )}
            </div>

            <div className="text-center mb-4">
              <Link to="/forgot-password" className="block text-[#ff4757] hover:text-[#ff3742] text-sm hover:underline font-medium transition-colors">
                Forgot your password?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#ff4757] hover:bg-[#ff3742] text-white py-3 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
            >
              {loading ? "Signing In..." : "SIGN IN"}
            </Button>
          </form>

          {/* Financial Friend Logo */}
          <div className="flex justify-center mt-8">
            <img 
              src={logoPath} 
              alt="Financial Friend Logo" 
              className="h-16 w-auto"
            />
          </div>
        </div>
      </div>

      {/* Right Side - Welcome Panel */}
      <div className="w-1/2 split-panel bg-gradient-to-br from-[#ff4757] to-[#ff3742] flex items-center justify-center p-8 text-white flip-card">
        <div className="page-transition text-center">
          <h2 className="text-4xl font-bold mb-4">New beginnings start here.</h2>
          <p className="text-lg mb-8 opacity-90">
            Let's make your money work for you.
          </p>
          <Link
            to="/signup"
            className="inline-block border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-[#ff4757] transition-all duration-500 transform hover:scale-105 flip-trigger"
          >
            SIGN UP
          </Link>
        </div>
      </div>
    </div>
  );
}