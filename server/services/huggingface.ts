/**
 * Hugging Face AI Image Generation Service
 * Uses the free Hugging Face Inference API for image generation
 */

interface GenerateImageParams {
  prompt: string;
  negativePrompt?: string | null;
  model: string;
}

/**
 * Generate an image using Hugging Face Inference API
 * @param prompt - The text prompt for image generation
 * @param negativePrompt - What to avoid in the image
 * @param model - The model ID to use (e.g., "stabilityai/stable-diffusion-xl-base-1.0")
 * @param projectId - The project ID (for tracking)
 * @returns Promise<string> - The image URL (base64 data URL)
 */
export async function generateImage(
  prompt: string,
  negativePrompt: string | null | undefined,
  model: string,
  projectId: string
): Promise<string> {
  const HF_TOKEN = process.env.HF_TOKEN;
  
  if (!HF_TOKEN) {
    throw new Error("HF_TOKEN environment variable is not set. Please add your Hugging Face API token.");
  }

  const API_URL = `https://api-inference.huggingface.co/models/${model}`;

  try {
    console.log(`[${projectId}] Starting image generation with model: ${model}`);
    console.log(`[${projectId}] Prompt: ${prompt}`);
    if (negativePrompt) {
      console.log(`[${projectId}] Negative prompt: ${negativePrompt}`);
    }

    // Build the request payload
    const payload: any = {
      inputs: prompt,
    };

    // Add negative prompt if provided and model supports it
    if (negativePrompt) {
      payload.negative_prompt = negativePrompt;
    }

    // Make request to Hugging Face
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[${projectId}] HF API error:`, errorText);
      
      // Handle common errors
      if (response.status === 503) {
        throw new Error("Model is currently loading. Please try again in a few seconds.");
      } else if (response.status === 401) {
        throw new Error("Invalid Hugging Face API token.");
      } else {
        throw new Error(`Image generation failed: ${errorText}`);
      }
    }

    // Get the image blob
    const imageBlob = await response.blob();
    console.log(`[${projectId}] Image generated successfully, size: ${imageBlob.size} bytes`);

    // Convert blob to base64 data URL
    const arrayBuffer = await imageBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${imageBlob.type};base64,${base64}`;

    console.log(`[${projectId}] Image converted to data URL (${base64.length} characters)`);
    
    return dataUrl;
  } catch (error: any) {
    console.error(`[${projectId}] Image generation error:`, error);
    throw error;
  }
}

/**
 * List of available free models on Hugging Face
 */
export const AVAILABLE_MODELS = [
  {
    id: "stabilityai/stable-diffusion-xl-base-1.0",
    name: "Stable Diffusion XL",
    description: "High-quality image generation, good balance of speed and quality",
    free: true,
  },
  {
    id: "black-forest-labs/FLUX.1-dev",
    name: "FLUX.1 Dev",
    description: "High-quality images with excellent prompt adherence",
    free: true,
  },
  {
    id: "black-forest-labs/FLUX.1-schnell",
    name: "FLUX.1 Schnell (Fast)",
    description: "Fastest generation, good quality",
    free: true,
  },
  {
    id: "stabilityai/stable-diffusion-2-1",
    name: "Stable Diffusion 2.1",
    description: "Classic model, reliable and fast",
    free: true,
  },
];
