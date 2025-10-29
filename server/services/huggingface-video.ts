/**
 * Hugging Face Video Generation Service (via Fal.ai)
 * Using Fal.ai's unified API for multiple free-tier video models
 */

export interface HFVideoResponse {
  video_id: string;
  status: "pending" | "processing" | "completed" | "failed";
  video_url?: string;
  error?: string;
}

/**
 * Generate video using Fal.ai API (CogVideoX, Hunyuan, or other free models)
 * @param prompt - Text description of the video
 * @param duration - Video duration in seconds (5-15s)
 * @param projectId - Project ID for tracking
 * @returns Promise<HFVideoResponse>
 */
export async function generateHFVideo(
  prompt: string,
  duration: number = 10,
  projectId: string
): Promise<HFVideoResponse> {
  const FAL_KEY = process.env.FAL_KEY;
  
  if (!FAL_KEY) {
    throw new Error("FAL_KEY environment variable is not set. Please configure your Fal.ai API key.");
  }
  
  try {
    console.log(`[${projectId}] Starting video generation with Fal.ai`);
    console.log(`[${projectId}] Prompt: ${prompt}`);
    console.log(`[${projectId}] Duration: ${duration}s`);
    
    // Using Fal.ai's video generation endpoint
    // Model: CogVideoX or similar free-tier model
    const response = await fetch("https://fal.run/fal-ai/cogvideox-5b", {
      method: "POST",
      headers: {
        "Authorization": `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
        negative_prompt: "worst quality, inconsistent motion, blurry, jittery, distorted",
        num_inference_steps: 30,
        guidance_scale: 6,
        num_frames: Math.min(49, Math.round(duration * 8)), // ~6s max at 8fps
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] Fal.ai API error (${response.status}):`, errorText);
      throw new Error(`Fal.ai API request failed: ${response.status} ${errorText}`);
    }
    
    const result = await response.json();
    const videoId = `hf_${projectId}_${Date.now()}`;
    
    // Fal.ai returns video URL directly in result.video.url
    const videoUrl = result.video?.url || result.url;
    
    if (!videoUrl) {
      throw new Error(`No video URL returned from Fal.ai: ${JSON.stringify(result)}`);
    }
    
    console.log(`[${projectId}] Video generation complete - URL: ${videoUrl}`);
    
    return {
      video_id: videoId,
      status: "completed",
      video_url: videoUrl,
    };
  } catch (error: any) {
    console.error(`[${projectId}] Video generation error:`, error);
    throw new Error(`Video generation failed: ${error.message}`);
  }
}

/**
 * Check status of video generation (alias for consistency)
 * @param videoId - The video ID from generateHFVideo
 * @returns Promise<HFVideoResponse>
 */
export async function checkHuggingFaceVideoStatus(videoId: string): Promise<HFVideoResponse> {
  // HuggingFace via Fal.ai returns results immediately (synchronous), 
  // so status is always completed if we have a video_id
  return {
    video_id: videoId,
    status: "completed",
    video_url: videoId, // For HF, the videoId is actually the URL
  };
}

/**
 * Check status of video generation (legacy)
 * @param videoId - The video ID from generateHFVideo
 * @returns Promise<HFVideoResponse>
 */
export async function getHFVideoStatus(videoId: string): Promise<HFVideoResponse> {
  return checkHuggingFaceVideoStatus(videoId);
}

/**
 * Available video models via Fal.ai
 */
export const HF_VIDEO_MODELS = [
  {
    id: "fal-ai/cogvideox-5b",
    name: "CogVideoX-5B",
    description: "High-quality text-to-video (6s max)",
    free: true,
  },
];
