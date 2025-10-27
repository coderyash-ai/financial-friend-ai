import * as functions from "firebase-functions";
import express from "express";
import cors from "cors";
import { registerRoutes } from "./routes";

// Create Express app for Firebase Functions
const app = express();

// Enable CORS for all routes
app.use(cors({ 
  origin: true,
  credentials: true 
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api") || path.startsWith("/")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      console.log(`[FIREBASE FUNCTION] ${logLine}`);
    }
  });

  next();
});

// Initialize routes
(async () => {
  try {
    await registerRoutes(app);
    console.log("✅ Routes registered successfully for Firebase Functions");
  } catch (error) {
    console.error("❌ Failed to register routes:", error);
  }
})();

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  console.error(`[FIREBASE FUNCTION ERROR] ${req.method} ${req.path}:`, err);
  res.status(status).json({ error: message });
});

// Export the Express app as a Firebase Function
export const api = functions.runWith({
  timeoutSeconds: 540,
  memory: "2GB"
}).https.onRequest(app);

// Health check function
export const healthCheck = functions.https.onRequest((req: functions.https.Request, res: functions.Response) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    message: "Financial Friend API is running on Firebase Functions" 
  });
});