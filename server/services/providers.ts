/**
 * Video Provider Configuration
 * Defines all available AI video generation providers with their specs
 */

export interface ProviderConfig {
  id: 'huggingface' | 'kling' | 'pika' | 'tavus';
  name: string;
  displayName: string;
  description: string;
  dailyLimit: number; // Credits per day (0 = unlimited)
  isFree: true;
  hasWatermark: boolean;
  speed: 'fast' | 'medium' | 'slow';
  quality: 'high' | 'medium' | 'basic';
  maxDuration: number; // seconds
  features: string[];
  bestFor: string[];
  enabled: boolean;
}

export const PROVIDER_CONFIGS: Record<string, ProviderConfig> = {
  huggingface: {
    id: 'huggingface',
    name: 'huggingface',
    displayName: 'Hugging Face (CogVideoX)',
    description: 'Open-source video generation via Fal.ai - pay-per-use',
    dailyLimit: 0, // Unlimited via API (pay-per-use)
    isFree: true,
    hasWatermark: false,
    speed: 'fast',
    quality: 'high',
    maxDuration: 15,
    features: ['High-quality 5B model', 'No watermark', 'Fast generation', 'Text-to-video'],
    bestFor: ['Product demos', 'Explainer videos', 'Marketing content', 'Social media ads'],
    enabled: true,
  },
  tavus: {
    id: 'tavus',
    name: 'tavus',
    displayName: 'Tavus (AI Avatars)',
    description: 'AI-powered avatar videos with lip sync - perfect for testimonials',
    dailyLimit: 0, // Unlimited for now (will add limits later)
    isFree: true,
    hasWatermark: false,
    speed: 'slow',
    quality: 'high',
    maxDuration: 120,
    features: ['AI avatars', 'Lip sync', 'Natural speech', 'Multiple personas'],
    bestFor: ['Testimonials', 'Spokesperson videos', 'Customer reviews', 'Brand ambassadors'],
    enabled: true,
  },
  kling: {
    id: 'kling',
    name: 'kling',
    displayName: 'Kling AI',
    description: 'High-quality cinematic videos via Fal.ai - pay-per-use',
    dailyLimit: 0, // Unlimited via API (pay-per-use)
    isFree: true,
    hasWatermark: false,
    speed: 'slow',
    quality: 'high',
    maxDuration: 10,
    features: ['Cinematic quality', '16:9 aspect ratio', 'HD export'],
    bestFor: ['Premium ads', 'Cinematic content', 'High-budget campaigns'],
    enabled: true, // Enabled via Fal.ai
  },
  pika: {
    id: 'pika',
    name: 'pika',
    displayName: 'Pika AI',
    description: 'Creative video effects via Fal.ai - pay-per-use',
    dailyLimit: 0, // Unlimited via API (pay-per-use)
    isFree: true,
    hasWatermark: false,
    speed: 'medium',
    quality: 'medium',
    maxDuration: 5,
    features: ['Creative effects', '16:9 aspect ratio', 'Fast generation'],
    bestFor: ['Artistic content', 'Social media clips', 'Creative ads'],
    enabled: true, // Enabled via Fal.ai
  },
};

/**
 * Get available providers (enabled only)
 */
export function getAvailableProviders(): ProviderConfig[] {
  return Object.values(PROVIDER_CONFIGS).filter(p => p.enabled);
}

/**
 * Get recommended provider based on use case
 */
export function getRecommendedProvider(useCase?: string): ProviderConfig {
  // For now, default to Hugging Face (unlimited and fast)
  const hf = PROVIDER_CONFIGS.huggingface;
  if (hf.enabled) return hf;
  
  // Fallback to first available provider
  const available = getAvailableProviders();
  return available[0] || PROVIDER_CONFIGS.huggingface;
}

/**
 * Check if user has remaining credits for a provider
 */
export function hasCreditsRemaining(dailyUsed: number, dailyLimit: number): boolean {
  if (dailyLimit === 0) return true; // Unlimited
  return dailyUsed < dailyLimit;
}

/**
 * Get credits remaining for a provider
 */
export function getCreditsRemaining(dailyUsed: number, dailyLimit: number): number {
  if (dailyLimit === 0) return Infinity;
  return Math.max(0, dailyLimit - dailyUsed);
}
