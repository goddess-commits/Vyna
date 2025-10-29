import Navigation from "@/components/Navigation";
import StudioWidget from "@/components/studio-widget";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import type { Bounty } from "@shared/schema";

export default function Studio() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  // Detect bountyId and participantEmail from URL query params (convert null to undefined)
  const bountyId = new URLSearchParams(window.location.search).get("bountyId") || undefined;
  const participantEmail = new URLSearchParams(window.location.search).get("participantEmail") || undefined;

  // Participant mode: If both bountyId and participantEmail exist, allow access without login
  const isParticipantMode = !!(bountyId && participantEmail);

  // Fetch bounty data if bountyId exists
  const { data: bounty } = useQuery<Bounty | undefined>({
    queryKey: bountyId ? [`/api/bounties/${bountyId}`] : ["studio-no-bounty"],
    enabled: !!bountyId,
  });

  // If participant mode, grant immediate access without auth check
  if (isParticipantMode) {
    return (
      <div>
        <Navigation />
        <StudioWidget embedded={false} bounty={bounty} participantEmail={participantEmail} />
      </div>
    );
  }

  // Not participant mode - require authentication
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/login");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // If not authenticated, show redirecting state
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground">Redirecting to login...</div>
      </div>
    );
  }

  // Authenticated user accessing studio
  return (
    <div>
      <Navigation />
      <StudioWidget embedded={false} bounty={bounty} participantEmail={participantEmail} />
    </div>
  );
}
