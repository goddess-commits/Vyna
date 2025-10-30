import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { apiRequest } from "./queryClient";

interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role?: string | null;
}

interface Workspace {
  id: string;
  name: string;
  ownerId: string;
}

interface Subscription {
  id: string;
  tier: "free" | "creator" | "pro" | "agency";
  status: "active" | "cancelled" | "past_due" | "trialing";
}

interface Credits {
  balance: number;
  used: number;
}

interface AuthContextType {
  user: User | null;
  workspace: Workspace | null;
  subscription: Subscription | null;
  credits: Credits | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [credits, setCredits] = useState<Credits | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  const fetchUser = async () => {
    try {
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setWorkspace(data.workspace);
        setSubscription(data.subscription);
        setCredits(data.credits);
      } else {
        setUser(null);
        setWorkspace(null);
        setSubscription(null);
        setCredits(null);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setUser(null);
      setWorkspace(null);
      setSubscription(null);
      setCredits(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await apiRequest("POST", "/api/auth/login", { email, password });

    await fetchUser();
    setLocation("/studio");
  };

  const signup = async (name: string, email: string, password: string) => {
    const response = await apiRequest("POST", "/api/auth/signup", { name, email, password });

    await fetchUser();
    setLocation("/studio");
  };

  const logout = async () => {
    await apiRequest("POST", "/api/auth/logout");

    setUser(null);
    setWorkspace(null);
    setSubscription(null);
    setCredits(null);
    setLocation("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        subscription,
        credits,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        logout,
        refetchUser: fetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
