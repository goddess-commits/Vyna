import { useQuery } from "@tanstack/react-query";

export interface PlatformStats {
  totalRewards: string;
  activeCreators: number;
  totalCampaigns: number;
  totalViews: number;
}

export interface TopCreator {
  participantId: string;
  username: string;
  email: string;
  totalEarnings: string;
  bountiesCompleted: number;
  totalScore: number;
}

export function useStats() {
  return useQuery<PlatformStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

export function useTopCreators(limit: number = 10) {
  return useQuery<TopCreator[]>({
    queryKey: ["/api/creators/top", limit],
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}
