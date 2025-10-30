import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import passport from "./auth";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import type { User } from "@shared/schema";

const router = Router();

// Validation schemas
const signupSchema = insertUserSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
}).omit({ passwordHash: true });

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// POST /api/auth/signup - Create new user account
router.post("/signup", async (req, res, next) => {
  try {
    // Validate request body
    const validatedData = signupSchema.parse(req.body);
    const { name, email, password, avatarUrl } = validatedData;

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ 
        message: "An account with this email already exists" 
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await storage.createUser({
      name,
      email,
      passwordHash,
      avatarUrl: avatarUrl || null,
    });

    // Create default workspace for user
    const workspace = await storage.createWorkspace({
      name: `${name}'s Workspace`,
      ownerId: user.id,
    });

    // Note: createWorkspace already creates subscription and credits automatically

    // Auto-login the user
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }

      // Return user data with workspace and subscription
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
        message: "Account created successfully",
      });
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      });
    }
    next(error);
  }
});

// POST /api/auth/login - Authenticate user
router.post("/login", (req, res, next) => {
  try {
    // Validate request body
    const validatedData = loginSchema.parse(req.body);

    // Use passport to authenticate
    passport.authenticate("local", (err: any, user: User | false, info: any) => {
      if (err) {
        return next(err);
      }

      if (!user) {
        return res.status(401).json({
          message: info?.message || "Invalid email or password",
        });
      }

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }

        res.json({
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            avatarUrl: user.avatarUrl,
          },
          message: "Login successful",
        });
      });
    })(req, res, next);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      });
    }
    next(error);
  }
});

// POST /api/auth/logout - End user session
router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    
    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }
      
      res.clearCookie("connect.sid");
      res.json({ message: "Logout successful" });
    });
  });
});

// PATCH /api/auth/update-role - Update user role (creator/participant)
router.patch("/update-role", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ 
      message: "Not authenticated" 
    });
  }

  try {
    const user = req.user as User;
    const { role } = req.body;

    // Validate role
    if (role !== "creator" && role !== "participant") {
      return res.status(400).json({
        message: "Invalid role. Must be 'creator' or 'participant'",
      });
    }

    // Update user role
    const updatedUser = await storage.updateUser(user.id, { role });

    if (!updatedUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        avatarUrl: updatedUser.avatarUrl,
        role: updatedUser.role,
      },
      message: "Role updated successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update role" });
  }
});

// GET /api/auth/me - Get current authenticated user with workspace and subscription
router.get("/me", async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ 
      message: "Not authenticated" 
    });
  }

  try {
    const user = req.user as User;

    // Get user's workspaces
    const workspaces = await storage.getUserWorkspaces(user.id);
    
    if (workspaces.length === 0) {
      return res.status(404).json({
        message: "No workspace found for user",
      });
    }

    // Get primary workspace (first one, or owned one)
    const workspace = workspaces.find(w => w.ownerId === user.id) || workspaces[0];

    // Get subscription for workspace
    const subscription = await storage.getWorkspaceSubscription(workspace.id);

    // Get credits for workspace
    const credits = await storage.getWorkspaceCredits(workspace.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
      workspace: {
        id: workspace.id,
        name: workspace.name,
        ownerId: workspace.ownerId,
      },
      subscription: subscription ? {
        id: subscription.id,
        tier: subscription.tier,
        status: subscription.status,
      } : null,
      credits: credits ? {
        balance: credits.balance,
        used: credits.used,
      } : null,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch user data",
    });
  }
});

export default router;
