/**
 * Tavus AI Video Generation Service
 * Uses the free Tavus API for AI-powered video generation with stock avatars
 */

export interface StockReplica {
  replica_id: string;
  replica_name: string;
  gender: string;
  thumbnail_video_url?: string;
}

export interface GenerateVideoParams {
  replicaId: string;
  script: string;
  videoName?: string;
}

export interface TavusVideoResponse {
  video_id: string;
  status: "queued" | "generating" | "completed" | "failed";
  download_url?: string;
  hosted_url?: string;
  replica_id: string;
  script: string;
  created_at: string;
}

/**
 * In-memory cache for stock replicas (1 hour TTL)
 */
let replicasCache: {
  data: StockReplica[];
  timestamp: number;
} | null = null;

const REPLICAS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Fetch available stock replicas from Tavus (with caching)
 */
export async function getStockReplicas(): Promise<StockReplica[]> {
  const TAVUS_API_KEY = process.env.TAVUS_API_KEY;
  
  if (!TAVUS_API_KEY) {
    throw new Error("TAVUS_API_KEY environment variable is not set.");
  }

  // Check cache
  const now = Date.now();
  if (replicasCache && (now - replicasCache.timestamp) < REPLICAS_CACHE_TTL) {
    console.log("Returning cached replicas");
    return replicasCache.data;
  }

  try {
    console.log("Fetching fresh replicas from Tavus API...");
    const response = await fetch("https://tavusapi.com/v2/replicas", {
      method: "GET",
      headers: {
        "x-api-key": TAVUS_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Tavus API error:", errorText);
      throw new Error(`Failed to fetch replicas: ${errorText}`);
    }

    const data = await response.json();
    const replicas = data.data || [];
    
    // Update cache
    replicasCache = {
      data: replicas,
      timestamp: now,
    };
    
    console.log(`Cached ${replicas.length} replicas`);
    return replicas;
  } catch (error: any) {
    console.error("Get stock replicas error:", error);
    // Return cached data if available, even if expired
    if (replicasCache) {
      console.log("Returning stale cached replicas due to API error");
      return replicasCache.data;
    }
    throw error;
  }
}

/**
 * Generate a video using Tavus API
 * @param replicaId - The stock replica ID to use
 * @param script - The text script for the avatar to speak
 * @param videoName - Optional name for the video
 * @param projectId - The project ID (for tracking)
 * @param duration - Video duration in seconds (30-120)
 * @returns Promise<TavusVideoResponse>
 */
export async function generateVideo(
  replicaId: string,
  script: string,
  videoName: string,
  projectId: string,
  duration: number = 60
): Promise<TavusVideoResponse> {
  const TAVUS_API_KEY = process.env.TAVUS_API_KEY;
  
  if (!TAVUS_API_KEY) {
    throw new Error("TAVUS_API_KEY environment variable is not set. Please add your Tavus API key.");
  }

  const API_URL = "https://tavusapi.com/v2/videos";

  try {
    console.log(`[${projectId}] Starting video generation with replica: ${replicaId}`);
    console.log(`[${projectId}] Script: ${script}`);
    console.log(`[${projectId}] Duration: ${duration}s`);

    // Build the request payload
    const payload: any = {
      replica_id: replicaId,
      script: script,
      video_name: videoName || `Vyna Video ${projectId}`,
    };

    // Add duration if Tavus supports it (API may use max_duration or similar field)
    // Note: Tavus may auto-calculate based on script length, but we'll try to pass it
    if (duration) {
      payload.max_duration = duration; // Try max_duration field
    }

    // Make request to Tavus
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "x-api-key": TAVUS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] Tavus API error:`, errorText);
      
      // Handle common errors
      if (response.status === 401) {
        throw new Error("Invalid Tavus API token.");
      } else if (response.status === 429) {
        throw new Error("Rate limit exceeded. Please try again later.");
      } else {
        throw new Error(`Video generation failed: ${errorText}`);
      }
    }

    const videoData = await response.json();
    console.log(`[${projectId}] Video generation started, video_id: ${videoData.video_id}`);
    
    return videoData;
  } catch (error: any) {
    console.error(`[${projectId}] Video generation error:`, error);
    throw error;
  }
}

/**
 * Get video status from Tavus
 * @param videoId - The Tavus video ID
 * @returns Promise<TavusVideoResponse>
 */
export async function getVideoStatus(videoId: string): Promise<TavusVideoResponse> {
  const TAVUS_API_KEY = process.env.TAVUS_API_KEY;
  
  if (!TAVUS_API_KEY) {
    throw new Error("TAVUS_API_KEY environment variable is not set.");
  }

  try {
    const response = await fetch(`https://tavusapi.com/v2/videos/${videoId}`, {
      method: "GET",
      headers: {
        "x-api-key": TAVUS_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Tavus API error for video ${videoId}:`, errorText);
      throw new Error(`Failed to fetch video status: ${errorText}`);
    }

    const videoData = await response.json();
    return videoData;
  } catch (error: any) {
    console.error(`Get video status error for ${videoId}:`, error);
    throw error;
  }
}

/**
 * Default stock replicas for quick start (when API call fails or for demo)
 * These are example IDs - actual IDs will come from the API
 */
export const DEFAULT_STOCK_REPLICAS: StockReplica[] = [
  {
    replica_id: "default-female-1",
    replica_name: "Professional Female Avatar",
    gender: "female",
  },
  {
    replica_id: "default-male-1",
    replica_name: "Professional Male Avatar",
    gender: "male",
  },
];
