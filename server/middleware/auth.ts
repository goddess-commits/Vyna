import { Request, Response, NextFunction } from "express";

/**
 * Middleware to require authentication for protected routes
 * Returns 401 if user is not authenticated
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
  }
  
  res.status(401).json({ 
    message: "Authentication required. Please log in to access this resource." 
  });
}
