/**
 * Kling AI Video Generation Service (via Fal.ai)
 * 66 daily free credits on web platform, pay-per-use via API
 */

export interface KlingVideoResponse {
  video_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  video_url?: string;
  error?: string;
}

/**
 * Generate video using Kling via Fal.ai API
 * @param prompt - Text description of the video
 * @param duration - Video duration in seconds (5-10s)
 * @param projectId - Project ID for tracking
 * @returns Promise<KlingVideoResponse>
 */
export async function generateKlingVideo(
  prompt: string,
  duration: number = 5,
  projectId: string
): Promise<KlingVideoResponse> {
  const FAL_KEY = process.env.FAL_KEY;
  
  if (!FAL_KEY) {
    throw new Error("FAL_KEY environment variable is not set. Please configure your Fal.ai API key.");
  }
  
  try {
    console.log(`[${projectId}] Starting Kling video generation via Fal.ai`);
    console.log(`[${projectId}] Prompt: ${prompt}`);
    console.log(`[${projectId}] Duration: ${duration}s`);
    
    // Kling via Fal.ai endpoint
    const response = await fetch("https://fal.run/fal-ai/kling-video/v1.5/standard/text-to-video", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
        duration: duration <= 5 ? "5" : "10", // Kling supports 5s or 10s
        aspect_ratio: "16:9",
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] Kling/Fal.ai API error (${response.status}):`, errorText);
      throw new Error(`Kling video generation failed: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    const videoId = `kling_${projectId}_${Date.now()}`;
    
    // Extract video URL from Fal.ai response
    const videoUrl = result.video?.url || result.url;
    
    if (!videoUrl) {
      throw new Error(`No video URL returned from Kling API: ${JSON.stringify(result)}`);
    }
    
    console.log(`[${projectId}] Kling video generation complete - URL: ${videoUrl}`);
    
    return {
      video_id: videoId,
      status: "completed",
      video_url: videoUrl,
    };
  } catch (error: any) {
    console.error(`[${projectId}] Kling video generation error:`, error);
    throw new Error(`Kling video generation failed: ${error.message}`);
  }
}
