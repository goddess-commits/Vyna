import { type Request, type Response, type NextFunction } from "express";
import rateLimit from "express-rate-limit";

// Simple API key middleware for admin operations
// In production, this should be replaced with proper JWT authentication
export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.header("X-API-Key");
  const validApiKey = process.env.ADMIN_API_KEY;

  // In development, skip API key check if not configured
  if (process.env.NODE_ENV === "development" && !validApiKey) {
    return next();
  }

  if (!validApiKey) {
    return res.status(500).json({ message: "Server configuration error" });
  }

  if (!apiKey || apiKey !== validApiKey) {
    return res.status(401).json({ message: "Unauthorized: Invalid or missing API key" });
  }

  next();
}

// Rate limiter for AI generation endpoints (prevents API quota abuse)
export const aiGenerationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per 15 minutes per IP
  message: "Too many AI generation requests. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});

// Rate limiter for general API endpoints
export const generalApiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute per IP
  message: "Too many requests. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for authentication-related endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per 15 minutes per IP
  message: "Too many attempts. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

// Sanitize error messages to avoid exposing internal details
export function sanitizeError(error: any): string {
  if (process.env.NODE_ENV === "development") {
    return error?.message || "An error occurred";
  }
  
  // In production, return generic messages only
  return "An error occurred. Please try again later.";
}

// Error handler middleware
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  const status = err.status || err.statusCode || 500;
  
  // Log error details server-side only
  if (status >= 500) {
    console.error("Server error:", {
      path: req.path,
      method: req.method,
      error: err.message,
      stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
  }

  // Send sanitized error to client
  const message = status < 500 ? err.message : sanitizeError(err);
  res.status(status).json({ message });
}
