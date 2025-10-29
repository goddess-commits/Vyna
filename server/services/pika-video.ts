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
    
    // Pika via Fal.ai endpoint  
    const response = await fetch("https://fal.run/fal-ai/pika", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
        aspect_ratio: "16:9",
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] Pika/Fal.ai API error (${response.status}):`, errorText);
      throw new Error(`Pika video generation failed: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    const videoId = `pika_${projectId}_${Date.now()}`;
    
    // Extract video URL from Fal.ai response
    const videoUrl = result.video?.url || result.url;
    
    if (!videoUrl) {
      throw new Error(`No video URL returned from Pika API: ${JSON.stringify(result)}`);
    }
    
    console.log(`[${projectId}] Pika video generation complete - URL: ${videoUrl}`);
    
    return {
      video_id: videoId,
      status: "completed",
      video_url: videoUrl,
    };
  } catch (error: any) {
    console.error(`[${projectId}] Pika video generation error:`, error);
    throw new Error(`Pika video generation failed: ${error.message}`);
  }
}
