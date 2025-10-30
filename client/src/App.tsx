import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import RoleSelectionModal from "@/components/role-selection-modal";
import Home from "@/pages/home";
import Studio from "@/pages/studio";
import Submissions from "@/pages/submissions";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Pricing from "@/pages/Pricing";
import Settings from "@/pages/settings";
import CreatorDashboard from "@/pages/creator-dashboard";
import UsageDashboard from "@/pages/UsageDashboard";
import TransactionHistory from "@/pages/TransactionHistory";
import BiotechDemo from "@/pages/biotech-demo";
import VynaConceptDemo from "@/pages/vyna-concept-demo";
import NotFound from "@/pages/not-found";

function Router() {
  const { user, isLoading } = useAuth();
  
  // Show role selection modal for authenticated users without a role
  const showRoleSelection = !isLoading && user && !user.role;

  return (
    <>
      <RoleSelectionModal isOpen={!!showRoleSelection} />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/studio" component={Studio} />
        <Route path="/submissions" component={Submissions} />
        <Route path="/settings">
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        </Route>
        <Route path="/creator/dashboard">
          <ProtectedRoute>
            <CreatorDashboard />
          </ProtectedRoute>
        </Route>
        <Route path="/usage">
          <ProtectedRoute>
            <UsageDashboard />
          </ProtectedRoute>
        </Route>
        <Route path="/usage/transactions">
          <ProtectedRoute>
            <TransactionHistory />
          </ProtectedRoute>
        </Route>
        <Route path="/demo/biotech" component={BiotechDemo} />
        <Route path="/demo/vyna-concept" component={VynaConceptDemo} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
