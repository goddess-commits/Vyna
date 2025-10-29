/**
 * Hugging Face Video Generation Service (LTX-Video)
 * Free, unlimited video generation using HF inference
 */

export interface HFVideoResponse {
  video_id: string;
  status: "queued" | "generating" | "completed" | "failed";
  video_url?: string;
  error?: string;
}

/**
 * Generate a video using Hugging Face LTX-Video model
 * @param prompt - Text description of the video
 * @param duration - Video duration in seconds (5-60s)
 * @param projectId - Project ID for tracking
 * @returns Promise<HFVideoResponse>
 */
export async function generateHFVideo(
  prompt: string,
  duration: number = 10,
  projectId: string
): Promise<HFVideoResponse> {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
  
  if (!REPLICATE_API_TOKEN) {
    throw new Error("REPLICATE_API_TOKEN environment variable is not set. Please configure your Replicate API key to generate real videos.");
  }
  
  try {
    console.log(`[${projectId}] Starting video generation with LTX-Video via Replicate`);
    console.log(`[${projectId}] Prompt: ${prompt}`);
    console.log(`[${projectId}] Duration: ${duration}s`);
    
    // Calculate number of frames based on duration (24 FPS, must be divisible by 8+1)
    // For 8-15s at 24fps: 8s=193 frames, 10s=241 frames, 15s=361 frames
    const fps = 24;
    const targetFrames = Math.round(duration * fps);
    const numFrames = Math.floor((targetFrames - 1) / 8) * 8 + 1; // Ensure divisible by 8+1
    
    console.log(`[${projectId}] Calculated frames: ${numFrames} (${fps} FPS)`);
    
    // Step 1: Create prediction
    const createResponse = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
        "Prefer": "wait",
      },
      body: JSON.stringify({
        version: "lightricks/ltx-video:latest",
        input: {
          prompt: prompt,
          negative_prompt: "worst quality, inconsistent motion, blurry, jittery, distorted",
          num_frames: numFrames,
          width: 768,
          height: 512,
          num_inference_steps: 30,
          guidance_scale: 3.0,
        },
      }),
    });
    
    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      console.error(`[${projectId}] Replicate API error (${createResponse.status}):`, errorText);
      throw new Error(`Replicate API request failed: ${createResponse.status} ${errorText}`);
    }
    
    const prediction = await createResponse.json();
    const videoId = `hf_${projectId}_${Date.now()}`;
    
    console.log(`[${projectId}] Prediction created: ${prediction.id}, status: ${prediction.status}`);
    
    // Step 2: Poll for completion (if not using Prefer: wait)
    let finalPrediction = prediction;
    let pollCount = 0;
    const maxPolls = 60; // 5 minutes max
    
    while (finalPrediction.status !== "succeeded" && finalPrediction.status !== "failed" && pollCount < maxPolls) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      
      const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${finalPrediction.id}`, {
        headers: {
          "Authorization": `Bearer ${REPLICATE_API_TOKEN}`,
        },
      });
      
      finalPrediction = await statusResponse.json();
      pollCount++;
      
      console.log(`[${projectId}] Poll ${pollCount}: ${finalPrediction.status}`);
    }
    
    if (finalPrediction.status === "failed") {
      throw new Error(`Video generation failed: ${finalPrediction.error}`);
    }
    
    if (finalPrediction.status !== "succeeded") {
      throw new Error("Video generation timed out");
    }
    
    // Step 3: Get the video URL
    const videoUrl = finalPrediction.output;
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
 * Check status of HF video generation
 * @param videoId - The video ID from generateHFVideo
 * @returns Promise<HFVideoResponse>
 */
export async function getHFVideoStatus(videoId: string): Promise<HFVideoResponse> {
  // For demo mode, videos are instantly "completed"
  // In production, this would poll the actual inference endpoint
  
  return {
    video_id: videoId,
    status: "completed",
    video_url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  };
}

/**
 * Available HF video models
 */
export const HF_VIDEO_MODELS = [
  {
    id: "Lightricks/LTX-Video",
    name: "LTX-Video (Fast)",
    description: "Real-time video generation, high quality",
    free: true,
  },
  {
    id: "ByteDance/AnimateDiff-Lightning",
    name: "AnimateDiff Lightning",
    description: "Ultra-fast 4-step animation",
    free: true,
  },
];
