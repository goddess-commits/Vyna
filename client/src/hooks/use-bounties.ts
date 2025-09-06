import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { 
  Bounty, 
  InsertBounty, 
  Participant, 
  InsertParticipant,
  LeaderboardEntry 
} from "@shared/schema";

// BOUNTY HOOKS

export function useBounties() {
  return useQuery<Bounty[]>({
    queryKey: ["/api/bounties"],
  });
}

export function useBounty(id: string) {
  return useQuery<Bounty>({
    queryKey: ["/api/bounties", id],
    enabled: !!id,
  });
}

export function useCreateBounty() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (bountyData: InsertBounty) => {
      const response = await apiRequest("POST", "/api/bounties", bountyData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
    },
  });
}

export function useUpdateBounty() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<InsertBounty>) => {
      const response = await apiRequest("PUT", `/api/bounties/${id}`, updates);
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", id] });
    },
  });
}

export function useDeleteBounty() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/bounties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
    },
  });
}

// PARTICIPANT HOOKS

export function useJoinBounty() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ bountyId, username, email }: { bountyId: string; username: string; email: string }) => {
      const response = await apiRequest("POST", `/api/bounties/${bountyId}/join`, { username, email });
      return response.json();
    },
    onSuccess: (_, { bountyId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "participants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "leaderboard"] });
    },
  });
}

export function useLeaveBounty() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ bountyId, participantId }: { bountyId: string; participantId: string }) => {
      await apiRequest("DELETE", `/api/bounties/${bountyId}/participants/${participantId}`);
    },
    onSuccess: (_, { bountyId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "participants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "leaderboard"] });
    },
  });
}

export function useBountyParticipants(bountyId: string) {
  return useQuery<Participant[]>({
    queryKey: ["/api/bounties", bountyId, "participants"],
    enabled: !!bountyId,
  });
}

// LEADERBOARD HOOKS

export function useBountyLeaderboard(bountyId: string) {
  return useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/bounties", bountyId, "leaderboard"],
    enabled: !!bountyId,
  });
}

export function useCompleteAction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      bountyId, 
      participantId, 
      scoreIncrement = 1 
    }: { 
      bountyId: string; 
      participantId: string; 
      scoreIncrement?: number; 
    }) => {
      const response = await apiRequest("POST", `/api/bounties/${bountyId}/participants/${participantId}/action`, { 
        scoreIncrement 
      });
      return response.json();
    },
    onSuccess: (_, { bountyId, participantId }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties", bountyId, "participants", participantId, "score"] });
    },
  });
}

export function useParticipantScore(bountyId: string, participantId: string) {
  return useQuery<LeaderboardEntry>({
    queryKey: ["/api/bounties", bountyId, "participants", participantId, "score"],
    enabled: !!bountyId && !!participantId,
  });
}

// LEGACY HOOKS (for backward compatibility)
export function useCards() {
  return useBounties();
}

export function useCard(id: string) {
  return useBounty(id);
}

export function useCreateCard() {
  return useCreateBounty();
}