import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { financialAI } from "./ai-service";
import { twilioOtpService } from "./twilio-service";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication API endpoints
  
  // Register new user endpoint
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, fullName, phoneNumber } = req.body;

      // Validate request
      if (!email || !password || !fullName || !phoneNumber) {
        return res.status(400).json({ 
          success: false,
          error: "All fields are required: email, password, fullName, phoneNumber" 
        });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ 
          success: false,
          error: "An account with this email already exists" 
        });
      }

      // Create new user
      const newUser = await storage.createUser({
        username: email, // Use email as username for simplicity
        email,
        password, // In production, this should be hashed
        fullName,
        phoneNumber
      });

      console.log(`[AUTH] New user registered: ${email}`);

      res.json({
        success: true,
        message: "Account created successfully",
        user: {
          id: newUser.id,
          email: newUser.email,
          fullName: newUser.fullName
        }
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to create account. Please try again." 
      });
    }
  });

  // Login endpoint
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validate request
      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          error: "Email and password are required" 
        });
      }

      // Check demo account
      if (email === "demo@example.com" && password === "password") {
        return res.json({
          success: true,
          message: "Demo login successful",
          user: {
            email: "demo@example.com",
            fullName: "Demo User"
          }
        });
      }

      // Validate user credentials
      const user = await storage.validatePassword(email, password);
      if (!user) {
        return res.status(401).json({ 
          success: false,
          error: "Invalid email or password" 
        });
      }

      console.log(`[AUTH] User logged in: ${email}`);

      res.json({
        success: true,
        message: "Login successful",
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName
        }
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ 
        success: false,
        error: "Login failed. Please try again." 
      });
    }
  });

  // Chat API endpoints
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, userId, userInfo } = req.body;

      // Validate request
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ 
          error: "Message is required and must be a string" 
        });
      }

      if (!userId || typeof userId !== 'string') {
        return res.status(400).json({ 
          error: "User ID is required" 
        });
      }

      // Get the current user's email if the user is authenticated
      let userEmail = userId; // Default to userId if not authenticated
      let actualUserId = null;
      let fullName = null;
      
      console.log(`[CHAT] Session check:`, req.session ? 'Session exists' : 'No session');
      console.log(`[CHAT] Session user:`, req.session?.user || 'No user in session');
      console.log(`[CHAT] Request userInfo:`, userInfo || 'No userInfo in request');
      
      // Method 1: Try session first
      if (req.session && req.session.user && req.session.user.email) {
        userEmail = req.session.user.email;
        actualUserId = req.session.user.id;
        fullName = req.session.user.fullName;
        console.log(`[CHAT] Method 1 - Session: ${userEmail} (ID: ${actualUserId}, Name: ${fullName})`);
      } 
      // Method 2: Try userInfo from request body (for published environments)
      else if (userInfo && userInfo.email) {
        userEmail = userInfo.email;
        actualUserId = userInfo.id;
        fullName = userInfo.fullName;
        console.log(`[CHAT] Method 2 - Request Body: ${userEmail} (ID: ${actualUserId}, Name: ${fullName})`);
      } 
      // Method 3: Database lookup if userId is an email
      else {
        const emailMatch = userId.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        if (emailMatch) {
          console.log(`[CHAT] Method 3 - Database lookup for: ${userId}`);
          try {
            const user = await storage.getUserByEmail(userId);
            if (user) {
              userEmail = user.email;
              actualUserId = user.id;
              fullName = user.fullName;
              console.log(`[CHAT] Method 3 - Found user: ${userEmail} (ID: ${actualUserId}, Name: ${fullName})`);
            }
          } catch (error) {
            console.error(`[CHAT] Method 3 - Database lookup failed:`, error);
          }
        }
      }

      // Generate AI response
      const response = await financialAI.generateResponse(userId, message);

      // Save the chat message to Supabase if response is successful
      if (response.success && userEmail) {
        try {
          await storage.saveChatMessage({
            userId: actualUserId,
            userEmail: userEmail,
            fullName: fullName,
            question: message,
            response: response.message,
            createdAt: new Date().toISOString()
          });
          console.log(`[CHAT] Saved message for user: ${userEmail}`);
        } catch (saveError) {
          console.error("[CHAT] Failed to save message:", saveError);
          // Don't fail the response if saving fails
        }
      }

      res.json(response);
    } catch (error: any) {
      console.error("Chat API error:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Sorry, I'm having trouble processing your request right now."
      });
    }
  });

  // Get chat history from Supabase
  app.get("/api/chat/supabase-history", async (req, res) => {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const userEmail = req.session.user.email;
      const chatHistory = await storage.getUserChatHistory(userEmail);

      res.json({
        success: true,
        messages: chatHistory
      });
    } catch (error: any) {
      console.error("Supabase chat history API error:", error);
      res.status(500).json({ 
        error: "Internal server error",
        message: "Failed to fetch chat history from database"
      });
    }
  });

  // Get chat history
  app.get("/api/chat/history/:userId", async (req, res) => {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({ 
          error: "User ID is required" 
        });
      }

      const history = financialAI.getHistory(userId);
      
      // Filter out system messages for client
      const userHistory = history.filter(msg => msg.role !== 'system');

      res.json({ history: userHistory });
    } catch (error: any) {
      console.error("Chat history API error:", error);
      res.status(500).json({ 
        error: "Failed to retrieve chat history" 
      });
    }
  });

  // Clear chat history
  app.delete("/api/chat/history/:userId", async (req, res) => {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({ 
          error: "User ID is required" 
        });
      }

      financialAI.clearHistory(userId);

      res.json({ message: "Chat history cleared successfully" });
    } catch (error: any) {
      console.error("Clear chat history API error:", error);
      res.status(500).json({ 
        error: "Failed to clear chat history" 
      });
    }
  });

  // Twilio OTP endpoints
  
  // Send OTP endpoint
  app.post("/api/send-otp", async (req, res) => {
    try {
      const { phoneNumber } = req.body;

      // Validate request
      if (!phoneNumber || typeof phoneNumber !== 'string') {
        return res.status(400).json({ 
          success: false,
          error: "Phone number is required and must be a string" 
        });
      }

      // Validate phone number format (basic validation)
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
      if (!phoneRegex.test(phoneNumber.replace(/[\s\-\(\)]/g, ''))) {
        return res.status(400).json({ 
          success: false,
          error: "Invalid phone number format" 
        });
      }

      console.log(`[OTP] Sending OTP to: ${phoneNumber}`);
      
      // Send OTP using Twilio
      const result = await twilioOtpService.sendOtp(phoneNumber);

      if (result.success) {
        console.log(`[OTP] Successfully sent OTP to: ${phoneNumber}`);
        res.json({
          success: true,
          message: result.message,
          sid: result.sid
        });
      } else {
        console.error(`[OTP] Failed to send OTP to: ${phoneNumber}`, result.message);
        res.status(400).json({
          success: false,
          error: result.message
        });
      }
    } catch (error: any) {
      console.error("Send OTP API error:", error);
      res.status(500).json({ 
        success: false,
        error: "Internal server error while sending OTP"
      });
    }
  });

  // Verify OTP endpoint
  app.post("/api/verify-otp", async (req, res) => {
    try {
      const { phoneNumber, code } = req.body;

      // Validate request
      if (!phoneNumber || typeof phoneNumber !== 'string') {
        return res.status(400).json({ 
          success: false,
          error: "Phone number is required and must be a string" 
        });
      }

      if (!code || typeof code !== 'string') {
        return res.status(400).json({ 
          success: false,
          error: "Verification code is required and must be a string" 
        });
      }

      // Validate code format (6 digits)
      if (!/^\d{6}$/.test(code)) {
        return res.status(400).json({ 
          success: false,
          error: "Verification code must be 6 digits" 
        });
      }

      console.log(`[OTP] Verifying OTP for: ${phoneNumber}`);
      
      // Verify OTP using Twilio
      const result = await twilioOtpService.verifyOtp(phoneNumber, code);

      if (result.success) {
        console.log(`[OTP] Verification result for ${phoneNumber}: ${result.valid ? 'VALID' : 'INVALID'}`);
        res.json({
          success: true,
          valid: result.valid,
          message: result.message
        });
      } else {
        console.error(`[OTP] Failed to verify OTP for: ${phoneNumber}`, result.message);
        res.status(400).json({
          success: false,
          valid: false,
          error: result.message
        });
      }
    } catch (error: any) {
      console.error("Verify OTP API error:", error);
      res.status(500).json({ 
        success: false,
        valid: false,
        error: "Internal server error while verifying OTP"
      });
    }
  });

  // Get Twilio service info (for debugging)
  app.get("/api/twilio-info", async (_req, res) => {
    try {
      const serviceInfo = twilioOtpService.getServiceInfo();
      res.json({
        success: true,
        ...serviceInfo,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error("Twilio info API error:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to get Twilio service info" 
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    try {
      res.json({ 
        status: "OK", 
        timestamp: new Date().toISOString(),
        service: "Financial Friend AI",
        version: "1.0.0"
      });
    } catch (error: any) {
      console.error("Health check error:", error);
      res.status(500).json({ 
        error: "Health check failed" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
