import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ImageProject, VideoProject, Credits, Template, Bounty } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Download, Trash2, Star, Image as ImageIcon, Video as VideoIcon, ExternalLink, Lightbulb, Clock, Library, Trophy, DollarSign, Calendar, Send } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import type { SubscriptionTier } from "@shared/tier-config";
import TemplateGallery from "./template-gallery";
import { format } from "date-fns";

const AVAILABLE_MODELS = [
  {
    id: "stabilityai/stable-diffusion-xl-base-1.0",
    name: "Stable Diffusion XL",
    description: "High-quality image generation",
  },
  {
    id: "black-forest-labs/FLUX.1-schnell",
    name: "FLUX.1 Schnell (Fast)",
    description: "Fastest generation",
  },
];

interface StudioWidgetProps {
  embedded?: boolean;
  onOpenExternal?: () => void;
  bounty?: Bounty;
  participantEmail?: string;
}

interface UpgradeModalState {
  isOpen: boolean;
  requiredTier: SubscriptionTier | null;
  currentTier: SubscriptionTier | null;
  message: string;
}

export default function StudioWidget({ embedded = false, onOpenExternal, bounty, participantEmail }: StudioWidgetProps) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"image" | "video">("image");
  const [upgradeModal, setUpgradeModal] = useState<UpgradeModalState>({
    isOpen: false,
    requiredTier: null,
    currentTier: null,
    message: "",
  });
  
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState(AVAILABLE_MODELS[0].id);
  
  const [script, setScript] = useState("");
  const [selectedReplica, setSelectedReplica] = useState("");
  const [selectedVideoTemplate, setSelectedVideoTemplate] = useState("");
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState("all");
  const [videoDuration, setVideoDuration] = useState(10); // Duration in seconds (8-15)
  const [selectedProvider, setSelectedProvider] = useState("huggingface"); // Default to HF
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  
  // Batch generation state
  const [batchMode, setBatchMode] = useState(false);
  const [batchPrompts, setBatchPrompts] = useState<{ id: string; prompt: string }[]>([
    { id: "1", prompt: "" },
  ]);
  
  // Platform/Aspect Ratio preset state
  const [selectedPlatform, setSelectedPlatform] = useState<"youtube" | "tiktok" | "square">("youtube");
  
  const platformPresets = {
    youtube: { name: "YouTube", aspectRatio: "16:9", resolution: "1920x1080", icon: "📺" },
    tiktok: { name: "TikTok/Instagram", aspectRatio: "9:16", resolution: "1080x1920", icon: "📱" },
    square: { name: "Square", aspectRatio: "1:1", resolution: "1080x1080", icon: "⬜" },
  };

  const { data: credits } = useQuery<Credits>({
    queryKey: ["/api/studio/credits"],
    staleTime: 30000, // Consider fresh for 30 seconds
  });

  const { data: providers = [] } = useQuery<any[]>({
    queryKey: ["/api/studio/providers"],
    refetchInterval: 60000, // Refresh every minute to update credits
    staleTime: 30000,
  });

  const { data: imageProjects = [], isLoading: imageProjectsLoading } = useQuery<ImageProject[]>({
    queryKey: ["/api/studio/projects"],
    refetchInterval: 30000, // Reduced from 5s to 30s - images complete quickly
    staleTime: 10000,
  });

  const { data: videoProjects = [], isLoading: videoProjectsLoading } = useQuery<VideoProject[]>({
    queryKey: ["/api/studio/video/projects"],
    refetchInterval: 10000, // Poll every 10 seconds for video status updates
    staleTime: 5000,
  });

  const { data: replicas = [] } = useQuery<any[]>({
    queryKey: ["/api/studio/replicas"],
    staleTime: 60 * 60 * 1000, // Cache for 1 hour (replicas rarely change)
    gcTime: 60 * 60 * 1000, // Keep in cache for 1 hour
  });

  // Fetch ad formula templates from database
  const { data: adTemplates = [] } = useQuery<Template[]>({
    queryKey: ["/api/studio/templates"],
    staleTime: 60 * 60 * 1000, // Cache for 1 hour (templates rarely change)
  });

  // Fetch submission credits for participant mode
  const { data: submissionCredits } = useQuery<{ credits: number; used: number; remaining: number }>({
    queryKey: bounty && participantEmail ? [`/api/bounties/${bounty.id}/credits/${participantEmail}`] : ["no-credits"],
    enabled: !!(bounty && participantEmail),
    staleTime: 10000, // Refresh credits every 10 seconds
  });

  // Create stable list of processing video IDs using useMemo
  const processingVideoIds = useMemo(() => {
    return videoProjects
      .filter((p) => p.status === "processing" || p.status === "pending")
      .map((p) => p.id)
      .sort()
      .join(',');
  }, [videoProjects]);

  // Store as array for polling
  const processingVideoIdsArray = useMemo(() => {
    return processingVideoIds ? processingVideoIds.split(',') : [];
  }, [processingVideoIds]);

  // Poll video status for processing videos only when processing IDs change
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear existing interval when processing IDs change
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }

    // If no processing videos, stop polling
    if (processingVideoIdsArray.length === 0) return;

    // Poll function that checks status (doesn't close over stale videoProjects)
    const pollStatus = async () => {
      // Use the stable IDs array from closure
      for (const videoId of processingVideoIdsArray) {
        try {
          await fetch(`/api/studio/video/projects/${videoId}/status`);
        } catch (error) {
          // Silent fail - errors logged server-side
        }
      }

      // Invalidate to refetch with updated statuses
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
    };

    // Poll immediately, then every 10 seconds
    pollStatus();
    pollIntervalRef.current = setInterval(pollStatus, 10000);

    // Cleanup
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, [processingVideoIdsArray]); // Only re-run when processing IDs array changes

  // Track completed videos and show notifications
  const previousVideoStatuses = useRef<Map<string, string>>(new Map());
  
  useEffect(() => {
    videoProjects.forEach((project) => {
      const previousStatus = previousVideoStatuses.current.get(project.id);
      
      // Check if video just completed
      if (previousStatus === "processing" && project.status === "completed") {
        const providerName = providers.find((p: any) => p.id === project.provider)?.displayName || project.provider;
        toast({
          title: "Video ready! ✨",
          description: `Your ${providerName} video has been generated successfully.`,
        });
      }
      
      // Check if video failed
      if (previousStatus === "processing" && project.status === "failed") {
        toast({
          title: "Video generation failed",
          description: project.errorMessage || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
      
      // Update status map
      previousVideoStatuses.current.set(project.id, project.status);
    });
  }, [videoProjects, providers]);

  // Track completed images and show notifications
  const previousImageStatuses = useRef<Map<string, string>>(new Map());
  
  useEffect(() => {
    imageProjects.forEach((project) => {
      const previousStatus = previousImageStatuses.current.get(project.id);
      
      // Check if image just completed
      if (previousStatus === "processing" && project.status === "completed") {
        toast({
          title: "Image ready! 🎨",
          description: "Your AI-generated image is ready to download.",
        });
      }
      
      // Check if image failed
      if (previousStatus === "processing" && project.status === "failed") {
        toast({
          title: "Image generation failed",
          description: project.errorMessage || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
      
      // Update status map
      previousImageStatuses.current.set(project.id, project.status);
    });
  }, [imageProjects]);

  // Show warning when submission credits are low
  useEffect(() => {
    if (submissionCredits && submissionCredits.remaining <= 2 && submissionCredits.remaining > 0) {
      const hasShownWarning = sessionStorage.getItem(`credits-warning-${bounty?.id}`);
      if (!hasShownWarning) {
        toast({
          title: "Low submission credits",
          description: `You have ${submissionCredits.remaining} submission credits remaining. Create quality submissions to maximize your bounty rewards!`,
          variant: "default",
        });
        sessionStorage.setItem(`credits-warning-${bounty?.id}`, "true");
      }
    }
  }, [submissionCredits, bounty]);

  const generateMutation = useMutation({
    mutationFn: async (data: { prompt: string; negativePrompt: string; model: string }) => {
      return await apiRequest("POST", "/api/studio/generate", data);
    },
    onSuccess: () => {
      toast({
        title: "Generation started!",
        description: "Your image is being created. This may take 20-60 seconds.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/credits"] });
      setPrompt("");
      setNegativePrompt("");
    },
    onError: (error: any) => {
      if (error.upgrade_required && error.required_tier && error.current_tier) {
        setUpgradeModal({
          isOpen: true,
          requiredTier: error.required_tier,
          currentTier: error.current_tier,
          message: error.error || "Upgrade required to access this feature",
        });
      } else {
        toast({
          title: "Generation failed",
          description: error.message || "Failed to start image generation",
          variant: "destructive",
        });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/studio/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/projects"] });
      toast({
        title: "Deleted",
        description: "Project deleted successfully",
      });
    },
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/studio/projects/${id}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/projects"] });
    },
  });

  const generateVideoMutation = useMutation({
    mutationFn: async (data: { provider: string; prompt: string; replicaId?: string; duration: number; resolution?: string }) => {
      return await apiRequest("POST", "/api/studio/video/generate-v2", data);
    },
    onSuccess: () => {
      const providerName = providers.find((p: any) => p.id === selectedProvider)?.displayName || selectedProvider;
      toast({
        title: "Video generation started!",
        description: `Your video is being created with ${providerName}. Check below for progress.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/providers"] }); // Update provider credits
      queryClient.invalidateQueries({ queryKey: ["/api/studio/credits"] });
      setScript("");
    },
    onError: (error: any) => {
      if (error.upgrade_required && error.required_tier && error.current_tier) {
        setUpgradeModal({
          isOpen: true,
          requiredTier: error.required_tier,
          currentTier: error.current_tier,
          message: error.error || "Upgrade required to access this feature",
        });
      } else {
        toast({
          title: "Generation failed",
          description: error.message || "Failed to start video generation",
          variant: "destructive",
        });
      }
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/studio/video/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
      toast({
        title: "Deleted",
        description: "Video project deleted successfully",
      });
    },
  });

  const toggleVideoFavoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/studio/video/projects/${id}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
    },
  });

  // Submit to bounty mutation
  const submitToBountyMutation = useMutation({
    mutationFn: async ({ imageProjectId, videoProjectId }: { imageProjectId?: string; videoProjectId?: string }) => {
      if (!bounty || !participantEmail) {
        throw new Error("Missing bounty or participant information");
      }
      return await apiRequest("POST", `/api/bounties/${bounty.id}/submit`, {
        participantEmail,
        imageProjectId,
        videoProjectId,
      });
    },
    onSuccess: (data: any) => {
      const creditsRemaining = data.creditsRemaining ?? submissionCredits?.remaining;
      toast({
        title: "Submitted! 🎉",
        description: creditsRemaining !== undefined 
          ? `Submission successful! ${creditsRemaining} submission credits remaining.`
          : "Your content has been submitted to the bounty. Check My Submissions to track status.",
      });
      // Refresh credits count
      queryClient.invalidateQueries({ queryKey: [`/api/bounties/${bounty?.id}/credits/${participantEmail}`] });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to submit content to bounty";
      const creditsInfo = error.creditsRemaining !== undefined 
        ? ` (${error.creditsRemaining} credits remaining)`
        : '';
      
      toast({
        title: "Submission failed",
        description: errorMessage + creditsInfo,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please enter a prompt to generate an image",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      prompt: prompt.trim(),
      negativePrompt: negativePrompt.trim(),
      model: selectedModel,
    });
  };

  const handleDownload = (imageUrl: string, projectId: string) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = `vyna-image-${projectId}.png`;
    link.click();
    toast({
      title: "Download started",
      description: "Your image is being downloaded.",
    });
  };

  const handleVideoDownload = (videoUrl: string, projectId: string) => {
    const link = document.createElement("a");
    link.href = videoUrl;
    link.download = `vyna-video-${projectId}.mp4`;
    link.click();
    toast({
      title: "Download started",
      description: "Your video is being downloaded.",
    });
  };

  const handleVideoTemplateSelect = async (templateId: string) => {
    setSelectedVideoTemplate(templateId);
    const template = adTemplates.find(t => t.id === templateId);
    if (template) {
      setScript(template.prompt);
      if (template.duration) {
        setVideoDuration(template.duration);
      }
      if (template.provider) {
        setSelectedProvider(template.provider);
      }
      
      // Track template usage
      try {
        await apiRequest("POST", `/api/studio/templates/${templateId}/use`, {});
      } catch (error) {
        console.error("Failed to track template usage:", error);
      }
    }
  };
  
  const handleTemplateSelect = async (template: Template) => {
    setScript(template.prompt);
    if (template.duration) {
      setVideoDuration(template.duration);
    }
    if (template.provider) {
      setSelectedProvider(template.provider);
    }
    setShowTemplateGallery(false);
    toast({
      title: "Template loaded",
      description: `"${template.name}" is ready to customize`,
    });
    
    // Track template usage
    try {
      await apiRequest("POST", `/api/studio/templates/${template.id}/use`, {});
    } catch (error) {
      console.error("Failed to track template usage:", error);
    }
  };

  const handleGenerateVideo = () => {
    if (!script.trim()) {
      toast({
        title: "Script required",
        description: "Please enter a script/prompt for your video",
        variant: "destructive",
      });
      return;
    }

    // Tavus requires replica selection
    if (selectedProvider === "tavus" && !selectedReplica) {
      toast({
        title: "Avatar required",
        description: "Please select an avatar for Tavus videos",
        variant: "destructive",
      });
      return;
    }

    generateVideoMutation.mutate({
      provider: selectedProvider,
      prompt: script.trim(),
      replicaId: selectedReplica || undefined,
      duration: videoDuration,
      resolution: platformPresets[selectedPlatform].resolution,
    });
  };

  // Batch mode helper functions
  const addBatchPrompt = () => {
    if (batchPrompts.length >= 5) {
      toast({
        title: "Maximum reached",
        description: "You can only generate up to 5 videos at once",
        variant: "destructive",
      });
      return;
    }
    const newId = (Math.max(...batchPrompts.map(p => parseInt(p.id)), 0) + 1).toString();
    setBatchPrompts([...batchPrompts, { id: newId, prompt: "" }]);
  };

  const removeBatchPrompt = (id: string) => {
    if (batchPrompts.length <= 1) {
      toast({
        title: "Cannot remove",
        description: "You need at least one prompt",
        variant: "destructive",
      });
      return;
    }
    setBatchPrompts(batchPrompts.filter(p => p.id !== id));
  };

  const updateBatchPrompt = (id: string, prompt: string) => {
    setBatchPrompts(batchPrompts.map(p => p.id === id ? { ...p, prompt } : p));
  };

  const handleGenerateBatch = () => {
    const validPrompts = batchPrompts.filter(p => p.prompt.trim());
    
    if (validPrompts.length === 0) {
      toast({
        title: "No prompts",
        description: "Please enter at least one prompt to generate videos",
        variant: "destructive",
      });
      return;
    }

    // Tavus requires replica selection
    if (selectedProvider === "tavus" && !selectedReplica) {
      toast({
        title: "Avatar required",
        description: "Please select an avatar for Tavus videos",
        variant: "destructive",
      });
      return;
    }

    // Generate all videos
    validPrompts.forEach((item) => {
      generateVideoMutation.mutate({
        provider: selectedProvider,
        prompt: item.prompt.trim(),
        replicaId: selectedReplica || undefined,
        duration: videoDuration,
        resolution: platformPresets[selectedPlatform].resolution,
      });
    });

    toast({
      title: `Batch generation started!`,
      description: `Generating ${validPrompts.length} video${validPrompts.length > 1 ? 's' : ''}. Check below for progress.`,
    });

    // Reset batch prompts
    setBatchPrompts([{ id: "1", prompt: "" }]);
  };

  const getTierBadgeColor = (tier: SubscriptionTier | null) => {
    const colors = {
      free: "bg-violet-500/20 text-violet-600 dark:text-violet-400 border-violet-500/30",
      creator: "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
      pro: "bg-pink-500/20 text-pink-600 dark:text-pink-400 border-pink-500/30",
      agency: "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30",
    };
    return tier ? colors[tier] : colors.free;
  };

  const getTierDisplayName = (tier: SubscriptionTier | null) => {
    const names = {
      free: "Free",
      creator: "Creator",
      pro: "Pro",
      agency: "Agency",
    };
    return tier ? names[tier] : "Free";
  };

  // Template helpers for API-based templates
  const templateCategories = [
    { id: "all", name: "All Templates" },
    { id: "product_demo", name: "Product Demo" },
    { id: "testimonial", name: "Testimonial" },
    { id: "social", name: "Social Proof" },
    { id: "promo", name: "Promo" },
    { id: "explainer", name: "Explainer" },
  ];

  const getFilteredTemplates = () => {
    if (selectedTemplateCategory === "all") {
      return adTemplates;
    }
    return adTemplates.filter(t => t.category === selectedTemplateCategory);
  };

  const getTemplateIcon = (category: string) => {
    const icons: Record<string, string> = {
      product_demo: "🎬",
      testimonial: "⭐",
      social: "👥",
      promo: "🎉",
      explainer: "📚",
      announcement: "📢",
    };
    return icons[category] || "🎨";
  };

  return (
    <div className={embedded ? "" : "min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900"}>
      {!embedded && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none hidden sm:block" aria-hidden="true">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-400/20 dark:bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/20 dark:bg-cyan-500/10 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
        </div>
      )}

      <div className={embedded ? "" : "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"}>
        {embedded && onOpenExternal && (
          <div className="flex justify-end mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenExternal}
              className="gap-2"
              data-testid="button-open-external"
            >
              <ExternalLink className="w-4 h-4" />
              Open in new window
            </Button>
          </div>
        )}

        <div className={bounty ? "grid grid-cols-1 xl:grid-cols-[320px,1fr] gap-8" : ""}>
          {/* Bounty Brief Sidebar - Only visible when bounty context exists */}
          {bounty && (
            <aside className="space-y-4">
              <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-primary/20 dark:border-primary/10 rounded-3xl shadow-2xl sticky top-8">
                <CardHeader className="border-b border-primary/20 pb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg text-slate-900 dark:text-white mb-1">
                        Bounty Brief
                      </CardTitle>
                      <CardDescription className="text-xs text-slate-600 dark:text-slate-400">
                        Create content for this campaign
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                      {bounty.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-4">
                      {bounty.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center flex-shrink-0">
                        <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Prize Pool</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          ${bounty.prizePool}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Points/Action</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {bounty.pointsPerAction} pts
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Deadline</p>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {format(new Date(bounty.expiryDate), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>

                    {/* Submission Credits - Only for participants */}
                    {participantEmail && submissionCredits && (
                      <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                        <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                          <Send className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-500 dark:text-slate-400">Submission Credits</p>
                          <p className={`text-sm font-bold ${
                            submissionCredits.remaining <= 2 
                              ? "text-red-600 dark:text-red-400" 
                              : "text-slate-900 dark:text-white"
                          }`}>
                            {submissionCredits.remaining} / {submissionCredits.credits} remaining
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </aside>
          )}

          {/* Main Studio Content */}
          <div className="flex-1 min-w-0">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "image" | "video")} className="w-full">
              <TabsList className={`grid w-full ${embedded ? 'max-w-sm' : 'max-w-md mx-auto'} grid-cols-2 mb-8 bg-white/20 dark:bg-slate-800/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-1`}>
                <TabsTrigger 
                  value="image" 
                  className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-lg"
                  data-testid="tab-image"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Images
                </TabsTrigger>
                <TabsTrigger 
                  value="video" 
                  className="rounded-xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-lg"
                  data-testid="tab-video"
                >
                  <VideoIcon className="w-4 h-4 mr-2" />
                  Videos
                </TabsTrigger>
              </TabsList>

          <TabsContent value="image" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                      <Sparkles className="w-5 h-5 text-violet-500" />
                      Create AI Image
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      Generate stunning images using free AI models
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="model" className="text-slate-900 dark:text-white">
                        AI Model
                      </Label>
                      <Select value={selectedModel} onValueChange={setSelectedModel}>
                        <SelectTrigger 
                          id="model"
                          className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
                          data-testid="select-model"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AVAILABLE_MODELS.map((model) => (
                            <SelectItem key={model.id} value={model.id}>
                              <div>
                                <div className="font-medium">{model.name}</div>
                                <div className="text-xs text-slate-500">{model.description}</div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="prompt" className="text-slate-900 dark:text-white">
                        Prompt
                      </Label>
                      <Textarea
                        id="prompt"
                        placeholder="A futuristic biotech laboratory with glowing purple and cyan holograms..."
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={4}
                        className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10 resize-none"
                        data-testid="input-prompt"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="negativePrompt" className="text-slate-900 dark:text-white">
                        Negative Prompt (Optional)
                      </Label>
                      <Textarea
                        id="negativePrompt"
                        placeholder="blurry, low quality, distorted..."
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        rows={2}
                        className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10 resize-none"
                        data-testid="input-negative-prompt"
                      />
                    </div>

                    <Button
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending || !prompt.trim()}
                      className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white font-semibold py-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="lg"
                      data-testid="button-generate"
                    >
                      {generateMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Starting Generation...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Generate Image (Free)
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                      Generation takes 20-60 seconds. Images appear in history below.
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-white">Generation History</CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      {imageProjects.length} image{imageProjects.length !== 1 ? "s" : ""} generated
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {imageProjectsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
                      </div>
                    ) : imageProjects.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                        No images yet. Generate your first image!
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {imageProjects.map((project) => (
                          <div
                            key={project.id}
                            className="backdrop-blur-md bg-white/20 dark:bg-slate-800/20 border border-white/20 dark:border-white/10 rounded-2xl p-4 space-y-3"
                            data-testid={`card-project-${project.id}`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-xs px-3 py-1 rounded-full font-medium ${
                                  project.status === "completed"
                                    ? "bg-green-500/20 text-green-700 dark:text-green-300"
                                    : project.status === "failed"
                                    ? "bg-red-500/20 text-red-700 dark:text-red-300"
                                    : project.status === "processing"
                                    ? "bg-blue-500/20 text-blue-700 dark:text-blue-300"
                                    : "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300"
                                }`}
                                data-testid={`status-${project.status}`}
                              >
                                {project.status}
                              </span>
                              <div className="flex gap-2">
                                {project.status === "completed" && (
                                  <>
                                    {bounty && participantEmail && (
                                      <Button
                                        variant="default"
                                        size="sm"
                                        onClick={() => submitToBountyMutation.mutate({ imageProjectId: project.id })}
                                        disabled={submitToBountyMutation.isPending || (submissionCredits?.remaining ?? 0) <= 0}
                                        className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                        data-testid={`button-submit-${project.id}`}
                                        title={(submissionCredits?.remaining ?? 0) <= 0 ? "No submission credits remaining" : "Submit to bounty"}
                                      >
                                        <Send className="w-4 h-4 mr-1" />
                                        {(submissionCredits?.remaining ?? 0) <= 0 ? "No Credits" : "Submit"}
                                      </Button>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleFavoriteMutation.mutate(project.id)}
                                      data-testid={`button-favorite-${project.id}`}
                                    >
                                      <Star
                                        className={`w-4 h-4 ${
                                          project.isFavorite ? "fill-yellow-400 text-yellow-400" : ""
                                        }`}
                                      />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDownload(project.imageUrl!, project.id)}
                                      data-testid={`button-download-${project.id}`}
                                    >
                                      <Download className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteMutation.mutate(project.id)}
                                  data-testid={`button-delete-${project.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            {project.status === "completed" && project.imageUrl ? (
                              <img
                                src={project.imageUrl}
                                alt={project.prompt}
                                className="w-full rounded-xl object-cover"
                                data-testid={`img-result-${project.id}`}
                              />
                            ) : project.status === "processing" || project.status === "pending" ? (
                              <div className="w-full h-48 bg-slate-200/50 dark:bg-slate-700/50 rounded-xl flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
                              </div>
                            ) : project.status === "failed" ? (
                              <div className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <p className="text-sm text-red-700 dark:text-red-300">
                                  {project.errorMessage || "Generation failed"}
                                </p>
                              </div>
                            ) : null}

                            <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2" data-testid={`text-prompt-${project.id}`}>
                              {project.prompt}
                            </p>

                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                              <span className="text-green-600 dark:text-green-400 font-medium">FREE</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="video" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                      <VideoIcon className="w-5 h-5 text-cyan-500" />
                      Create AI Video
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      Generate videos with multiple AI providers - all free
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="provider" className="text-slate-900 dark:text-white">
                          AI Provider
                        </Label>
                        <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                          <SelectTrigger 
                            id="provider"
                            className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
                            data-testid="select-provider"
                          >
                            <SelectValue placeholder="Choose a provider..." />
                          </SelectTrigger>
                          <SelectContent>
                            {providers.map((provider: any) => (
                              <SelectItem 
                                key={provider.id} 
                                value={provider.id}
                                disabled={!provider.available}
                              >
                                <div className="flex items-center justify-between w-full gap-4">
                                  <span className="font-medium">{provider.displayName}</span>
                                  <div className="flex items-center gap-2 text-xs">
                                    <span className={provider.available ? "text-green-600" : "text-red-600"}>
                                      {provider.dailyLimit === 0 
                                        ? "Unlimited" 
                                        : `${provider.dailyRemaining}/${provider.dailyLimit}`}
                                    </span>
                                    <span className="text-slate-400">|</span>
                                    <span className="text-violet-600">{provider.speed}</span>
                                  </div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {providers.find((p: any) => p.id === selectedProvider) && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {providers.find((p: any) => p.id === selectedProvider).description}
                          </p>
                        )}
                      </div>

                      {selectedProvider === "tavus" && (
                        <div className="space-y-2">
                          <Label htmlFor="avatar" className="text-slate-900 dark:text-white">
                            AI Avatar
                          </Label>
                          <Select value={selectedReplica} onValueChange={setSelectedReplica}>
                            <SelectTrigger 
                              id="avatar"
                              className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10"
                              data-testid="select-avatar"
                            >
                              <SelectValue placeholder="Choose an avatar..." />
                            </SelectTrigger>
                            <SelectContent>
                              {replicas.map((replica: any) => (
                                <SelectItem key={replica.replica_id} value={replica.replica_id}>
                                  {replica.replica_name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {replicas.length} stock avatars available (Free)
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                      <Label className="text-slate-900 dark:text-white flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-500" />
                        Ad Formula Templates
                      </Label>
                      <Select value={selectedTemplateCategory} onValueChange={setSelectedTemplateCategory}>
                        <SelectTrigger className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {templateCategories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Proven ad formulas to boost conversions
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                      {getFilteredTemplates().map((template) => (
                        <button
                          key={template.id}
                          onClick={() => handleVideoTemplateSelect(template.id)}
                          className={`text-left p-3 rounded-xl border transition-all hover:border-cyan-500/50 ${
                            selectedVideoTemplate === template.id
                              ? "border-cyan-500 bg-cyan-500/10"
                              : "border-white/20 dark:border-white/10 bg-white/20 dark:bg-slate-800/20"
                          }`}
                          data-testid={`video-template-${template.id}`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-lg">{getTemplateIcon(template.category)}</span>
                            <div>
                              <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">
                                {template.name}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                                {template.description}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Platform/Aspect Ratio Presets */}
                    <div className="space-y-2">
                      <Label className="text-slate-900 dark:text-white flex items-center gap-2">
                        <VideoIcon className="w-4 h-4 text-cyan-500" />
                        Platform / Aspect Ratio
                      </Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(Object.keys(platformPresets) as Array<keyof typeof platformPresets>).map((platform) => {
                          const preset = platformPresets[platform];
                          return (
                            <button
                              key={platform}
                              onClick={() => setSelectedPlatform(platform)}
                              className={`p-3 rounded-xl border-2 transition-all ${
                                selectedPlatform === platform
                                  ? "border-cyan-500 bg-cyan-500/10"
                                  : "border-white/20 dark:border-white/10 bg-white/10 dark:bg-slate-800/10 hover:border-cyan-500/50"
                              }`}
                              data-testid={`button-platform-${platform}`}
                            >
                              <div className="text-center">
                                <div className="text-2xl mb-1">{preset.icon}</div>
                                <p className="text-xs font-medium text-slate-900 dark:text-white">{preset.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">{preset.aspectRatio}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Selected: {platformPresets[selectedPlatform].resolution} ({platformPresets[selectedPlatform].aspectRatio})
                      </p>
                    </div>

                    {/* Batch Mode Toggle */}
                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-violet-500/10 to-cyan-500/10 border border-violet-500/20 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">Batch Generation</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Generate up to 5 videos at once</p>
                        </div>
                      </div>
                      <Button
                        variant={batchMode ? "default" : "outline"}
                        size="sm"
                        onClick={() => setBatchMode(!batchMode)}
                        className={batchMode ? "bg-violet-600 hover:bg-violet-700 text-white" : ""}
                        data-testid="button-toggle-batch"
                      >
                        {batchMode ? "Enabled" : "Enable"}
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="script" className="text-slate-900 dark:text-white">
                          {batchMode ? "Video Prompts" : (selectedProvider === "tavus" ? "Script" : "Prompt")}
                        </Label>
                        {!batchMode && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowTemplateGallery(true)}
                            className="gap-2 border-violet-500/30 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10"
                            data-testid="button-browse-templates"
                          >
                            <Library className="w-4 h-4" />
                            Browse Templates
                          </Button>
                        )}
                      </div>
                      
                      {batchMode ? (
                        <div className="space-y-3">
                          {batchPrompts.map((item, index) => (
                            <div key={item.id} className="flex gap-2">
                              <div className="flex-1">
                                <Textarea
                                  placeholder={`Video ${index + 1}: ${selectedProvider === "tavus" 
                                    ? "Hi, I'm excited to share..." 
                                    : "A professional product demo..."}`}
                                  value={item.prompt}
                                  onChange={(e) => updateBatchPrompt(item.id, e.target.value)}
                                  rows={2}
                                  className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10 resize-none"
                                  data-testid={`input-batch-prompt-${index}`}
                                />
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeBatchPrompt(item.id)}
                                disabled={batchPrompts.length <= 1}
                                className="self-start"
                                data-testid={`button-remove-batch-${index}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={addBatchPrompt}
                            disabled={batchPrompts.length >= 5}
                            className="w-full border-dashed border-violet-500/30 text-violet-600 dark:text-violet-400 hover:bg-violet-500/10"
                            data-testid="button-add-batch-prompt"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Add Prompt ({batchPrompts.length}/5)
                          </Button>
                        </div>
                      ) : (
                        <>
                          <Textarea
                            id="script"
                            placeholder={selectedProvider === "tavus" 
                              ? "Hi, I'm excited to share this amazing product with you..." 
                              : "A professional product demonstration video showing a smartphone with smooth camera movement..."}
                            value={script}
                            onChange={(e) => setScript(e.target.value)}
                            rows={6}
                            className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10 resize-none"
                            data-testid="input-script"
                          />
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {script.length} characters {selectedProvider === "tavus" && `(~${Math.ceil(script.length / 10)} seconds to read)`}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="duration" className="text-slate-900 dark:text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-violet-500" />
                        Video Duration: {videoDuration} seconds
                      </Label>
                      <Slider
                        id="duration"
                        min={8}
                        max={15}
                        step={1}
                        value={[videoDuration]}
                        onValueChange={(value) => setVideoDuration(value[0])}
                        className="w-full"
                        data-testid="slider-duration"
                      />
                      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>8s</span>
                        <span>10s</span>
                        <span>15s</span>
                      </div>
                    </div>

                    <Button
                      onClick={batchMode ? handleGenerateBatch : handleGenerateVideo}
                      disabled={
                        generateVideoMutation.isPending || 
                        (batchMode ? batchPrompts.every(p => !p.prompt.trim()) : !script.trim()) || 
                        (selectedProvider === "tavus" && !selectedReplica)
                      }
                      className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold py-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="lg"
                      data-testid="button-generate-video"
                    >
                      {generateVideoMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Starting Generation...
                        </>
                      ) : batchMode ? (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Generate All ({batchPrompts.filter(p => p.prompt.trim()).length})
                        </>
                      ) : (
                        <>
                          <VideoIcon className="w-5 h-5 mr-2" />
                          Generate Video (Free)
                        </>
                      )}
                    </Button>

                      <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                        {batchMode 
                          ? `Generate multiple videos in parallel. ${batchPrompts.filter(p => p.prompt.trim()).length} video${batchPrompts.filter(p => p.prompt.trim()).length !== 1 ? 's' : ''} ready to generate.`
                          : "Video generation may take several minutes. Videos appear in history below."}
                      </p>
                    </>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="text-slate-900 dark:text-white">Video History</CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      {videoProjects.length} video{videoProjects.length !== 1 ? "s" : ""} generated
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {videoProjectsLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                      </div>
                    ) : videoProjects.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                        No videos yet. Generate your first video!
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-[600px] overflow-y-auto">
                        {videoProjects.map((project) => (
                          <div
                            key={project.id}
                            className="backdrop-blur-md bg-white/20 dark:bg-slate-800/20 border border-white/20 dark:border-white/10 rounded-2xl p-4 space-y-3"
                            data-testid={`card-video-project-${project.id}`}
                          >
                            <div className="flex items-center justify-between">
                              {project.status === "processing" || project.status === "pending" ? (
                                <div className="flex-1 mr-4">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                                      Generating... {project.progress || 0}%
                                    </span>
                                  </div>
                                  <Progress 
                                    value={project.progress || 0} 
                                    className="h-2"
                                    data-testid={`progress-video-${project.id}`}
                                  />
                                </div>
                              ) : (
                                <span
                                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                                    project.status === "completed"
                                      ? "bg-green-500/20 text-green-700 dark:text-green-300"
                                      : "bg-red-500/20 text-red-700 dark:text-red-300"
                                  }`}
                                  data-testid={`video-status-${project.status}`}
                                >
                                  {project.status}
                                </span>
                              )}
                              <div className="flex gap-2">
                                {project.status === "completed" && (
                                  <>
                                    {bounty && participantEmail && (
                                      <Button
                                        variant="default"
                                        size="sm"
                                        onClick={() => submitToBountyMutation.mutate({ videoProjectId: project.id })}
                                        disabled={submitToBountyMutation.isPending || (submissionCredits?.remaining ?? 0) <= 0}
                                        className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                        data-testid={`button-submit-video-${project.id}`}
                                        title={(submissionCredits?.remaining ?? 0) <= 0 ? "No submission credits remaining" : "Submit to bounty"}
                                      >
                                        <Send className="w-4 h-4 mr-1" />
                                        {(submissionCredits?.remaining ?? 0) <= 0 ? "No Credits" : "Submit"}
                                      </Button>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => toggleVideoFavoriteMutation.mutate(project.id)}
                                      data-testid={`button-favorite-video-${project.id}`}
                                    >
                                      <Star
                                        className={`w-4 h-4 ${
                                          project.isFavorite ? "fill-yellow-400 text-yellow-400" : ""
                                        }`}
                                      />
                                    </Button>
                                    {project.videoUrl && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleVideoDownload(project.videoUrl!, project.id)}
                                        data-testid={`button-download-video-${project.id}`}
                                      >
                                        <Download className="w-4 h-4" />
                                      </Button>
                                    )}
                                  </>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteVideoMutation.mutate(project.id)}
                                  data-testid={`button-delete-video-${project.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            {project.status === "completed" && project.videoUrl ? (
                              <video
                                src={project.videoUrl}
                                controls
                                className="w-full rounded-xl"
                                data-testid={`video-result-${project.id}`}
                              >
                                Your browser does not support the video tag.
                              </video>
                            ) : project.status === "processing" || project.status === "pending" ? (
                              <div className="w-full h-48 bg-slate-200/50 dark:bg-slate-700/50 rounded-xl flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                              </div>
                            ) : project.status === "failed" ? (
                              <div className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <p className="text-sm text-red-700 dark:text-red-300">
                                  {project.errorMessage || "Video generation failed"}
                                </p>
                              </div>
                            ) : null}

                            <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2" data-testid={`text-video-script-${project.id}`}>
                              {project.prompt}
                            </p>

                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                              <span className="text-green-600 dark:text-green-400 font-medium">FREE</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Template Gallery Dialog */}
      <Dialog open={showTemplateGallery} onOpenChange={setShowTemplateGallery}>
        <DialogContent className="bg-slate-900 border-slate-700/50 backdrop-blur-2xl max-w-6xl max-h-[90vh] overflow-y-auto text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-white">Template Library</DialogTitle>
          </DialogHeader>
          <TemplateGallery onSelectTemplate={handleTemplateSelect} />
        </DialogContent>
      </Dialog>

      {/* Upgrade Modal */}
      <AlertDialog open={upgradeModal.isOpen} onOpenChange={(open) => setUpgradeModal({ ...upgradeModal, isOpen: open })}>
        <AlertDialogContent className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl text-slate-900 dark:text-white">Upgrade Required</AlertDialogTitle>
            <AlertDialogDescription className="space-y-4 text-base">
              <p className="text-slate-700 dark:text-slate-300 font-medium">{upgradeModal.message}</p>
              <div className="grid grid-cols-2 gap-4 p-4 backdrop-blur-md bg-white/20 dark:bg-slate-800/20 border border-white/20 dark:border-white/10 rounded-2xl">
                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Current Tier</p>
                  <Badge variant="outline" className={getTierBadgeColor(upgradeModal.currentTier)}>
                    {getTierDisplayName(upgradeModal.currentTier)}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Required Tier</p>
                  <Badge variant="outline" className={getTierBadgeColor(upgradeModal.requiredTier)}>
                    {getTierDisplayName(upgradeModal.requiredTier)}
                  </Badge>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-upgrade">
              Maybe Later
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setUpgradeModal({ ...upgradeModal, isOpen: false });
                setLocation("/pricing");
              }}
              className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700"
              data-testid="button-view-pricing"
            >
              View Pricing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
