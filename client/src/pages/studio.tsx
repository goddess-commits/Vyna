import Navigation from "@/components/Navigation";
import StudioWidget from "@/components/studio-widget";
import { useQuery } from "@tanstack/react-query";
import type { Bounty } from "@shared/schema";

export default function Studio() {
  // Detect bountyId and participantEmail from URL query params (convert null to undefined)
  const bountyId = new URLSearchParams(window.location.search).get("bountyId") || undefined;
  const participantEmail = new URLSearchParams(window.location.search).get("participantEmail") || undefined;

  // Fetch bounty data if bountyId exists
  const { data: bounty } = useQuery<Bounty | undefined>({
    queryKey: bountyId ? [`/api/bounties/${bountyId}`] : ["studio-no-bounty"],
    enabled: !!bountyId,
  });

  return (
    <div>
      <Navigation />
      <StudioWidget embedded={false} bounty={bounty} participantEmail={participantEmail} />
    </div>
  );
}
