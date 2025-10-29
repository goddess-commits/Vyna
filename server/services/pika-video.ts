/**
 * Pika AI Video Generation Service (via Fal.ai)
 * 30 daily free credits on web platform, pay-per-use via API
 */

export interface PikaVideoResponse {
  video_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  video_url?: string;
  error?: string;
}

/**
 * Check status of Pika video generation
 * @param requestId - Fal.ai request ID
 * @returns Promise<PikaVideoResponse>
 */
export async function checkPikaVideoStatus(requestId: string): Promise<PikaVideoResponse> {
  const FAL_KEY = process.env.FAL_KEY;
  
  if (!FAL_KEY) {
    throw new Error("FAL_KEY environment variable is not set.");
  }
  
  try {
    const statusResponse = await fetch(`https://queue.fal.run/fal-ai/pika/v2.2/text-to-video/requests/${requestId}/status`, {
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
      },
    });
    
    if (!statusResponse.ok) {
      throw new Error(`Failed to check status: ${statusResponse.status}`);
    }
    
    const statusData = await statusResponse.json();
    
    if (statusData.status === "COMPLETED") {
      const resultResponse = await fetch(`https://queue.fal.run/fal-ai/pika/v2.2/text-to-video/requests/${requestId}`, {
        headers: {
          "Authorization": `Key ${FAL_KEY}`,
        },
      });
      
      const finalResult = await resultResponse.json();
      const videoUrl = finalResult.video?.url;
      
      return {
        video_id: requestId,
        status: "completed",
        video_url: videoUrl,
      };
    } else if (statusData.status === "FAILED") {
      return {
        video_id: requestId,
        status: "failed",
        error: statusData.error || "Generation failed",
      };
    } else {
      return {
        video_id: requestId,
        status: "processing",
      };
    }
  } catch (error: any) {
    console.error(`Error checking Pika status for ${requestId}:`, error);
    throw error;
  }
}

/**
 * Generate video using Pika via Fal.ai API
 * @param prompt - Text description of the video
 * @param duration - Video duration in seconds (3-5s)
 * @param projectId - Project ID for tracking
 * @returns Promise<PikaVideoResponse>
 */
export async function generatePikaVideo(
  prompt: string,
  duration: number = 3,
  projectId: string
): Promise<PikaVideoResponse> {
  const FAL_KEY = process.env.FAL_KEY;
  
  if (!FAL_KEY) {
    throw new Error("FAL_KEY environment variable is not set. Please configure your Fal.ai API key.");
  }
  
  try {
    console.log(`[${projectId}] Starting Pika video generation via Fal.ai`);
    console.log(`[${projectId}] Prompt: ${prompt}`);
    console.log(`[${projectId}] Duration: ${duration}s`);
    
    // Pika v2.2 text-to-video via Fal.ai endpoint  
    const response = await fetch("https://queue.fal.run/fal-ai/pika/v2.2/text-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
        resolution: "720p",
        duration: Math.min(duration, 5), // Pika supports 3-5 seconds
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] Pika/Fal.ai API error (${response.status}):`, errorText);
      throw new Error(`Pika video generation failed: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    const requestId = result.request_id;
    
    if (!requestId) {
      throw new Error(`No request_id returned from Pika API: ${JSON.stringify(result)}`);
    }
    
    console.log(`[${projectId}] Pika video queued - request_id: ${requestId}`);
    
    // Return immediately - client will poll for status
    return {
      video_id: requestId,
      status: "processing",
    };
  } catch (error: any) {
    console.error(`[${projectId}] Pika video generation error:`, error);
    throw new Error(`Pika video generation failed: ${error.message}`);
  }
}
