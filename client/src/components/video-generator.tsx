import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Loader2, Sparkles, Video, User, Lock, Monitor } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AD_TEMPLATES, TEMPLATE_CATEGORIES, getTemplatesByCategory } from "@/lib/ad-templates";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { TIER_LIMITS, type SubscriptionTier } from "@shared/tier-config";
import { useLocation } from "wouter";

interface StockReplica {
  replica_id: string;
  replica_name: string;
  gender: string;
  thumbnail_video_url?: string;
}

type Resolution = "720p" | "1080p" | "4k";

interface UpgradeModalState {
  isOpen: boolean;
  requiredTier: SubscriptionTier | null;
  currentTier: SubscriptionTier | null;
  message: string;
}

export default function VideoGenerator() {
  const { subscription } = useAuth();
  const userTier: SubscriptionTier = subscription?.tier || "free";
  const tierLimits = TIER_LIMITS[userTier];
  
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [script, setScript] = useState("");
  const [videoName, setVideoName] = useState("");
  const [selectedReplica, setSelectedReplica] = useState<string>("");
  const [resolution, setResolution] = useState<Resolution>(tierLimits.maxResolution);
  const [upgradeModal, setUpgradeModal] = useState<UpgradeModalState>({
    isOpen: false,
    requiredTier: null,
    currentTier: null,
    message: "",
  });
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Sync resolution with tier changes (handle async auth loading)
  useEffect(() => {
    // Only update if the current resolution exceeds the new tier's max
    // This prevents overwriting user's intentional selection within their tier
    const resolutionValues: Record<Resolution, number> = { "720p": 1, "1080p": 2, "4k": 3 };
    const currentValue = resolutionValues[resolution];
    const maxValue = resolutionValues[tierLimits.maxResolution];
    
    if (currentValue > maxValue) {
      // User's tier was downgraded or auth just loaded showing lower tier
      // Snap to max allowed resolution
      setResolution(tierLimits.maxResolution);
    } else if (subscription && currentValue < maxValue && resolution === "720p") {
      // Auth just loaded and user has higher tier than default free
      // Auto-upgrade to their tier's max (only if still at 720p default)
      setResolution(tierLimits.maxResolution);
    }
  }, [tierLimits.maxResolution, subscription]);

  // Fetch available avatars
  const { data: replicas = [], isLoading: loadingReplicas } = useQuery<StockReplica[]>({
    queryKey: ["/api/studio/replicas"],
  });

  // Video generation mutation
  const generateMutation = useMutation({
    mutationFn: async (data: { replicaId: string; script: string; videoName: string; resolution: Resolution }) => {
      return apiRequest("/api/studio/video/generate", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/credits"] });
      toast({
        title: "Video generation started!",
        description: "Your video is being created. Check the history tab for progress.",
      });
      // Reset form
      setScript("");
      setVideoName("");
      setSelectedTemplate("");
    },
    onError: (error: any) => {
      // Check if it's a tier gate 403 error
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

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = AD_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setScript(template.videoScript);
    }
  };

  const handleGenerate = () => {
    if (!selectedReplica) {
      toast({
        title: "Select an avatar",
        description: "Please choose an avatar for your video",
        variant: "destructive",
      });
      return;
    }

    if (!script.trim()) {
      toast({
        title: "Script required",
        description: "Please enter a script for your video",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      replicaId: selectedReplica,
      script: script.trim(),
      videoName: videoName || `Vyna Video ${Date.now()}`,
      resolution,
    });
  };

  const getResolutionInfo = (res: Resolution) => {
    const info = {
      "720p": { label: "720p (HD)", dimensions: "1280x720", size: "~50-100 MB", requiredTier: "free" as SubscriptionTier },
      "1080p": { label: "1080p (Full HD)", dimensions: "1920x1080", size: "~100-200 MB", requiredTier: "creator" as SubscriptionTier },
      "4k": { label: "4K (Ultra HD)", dimensions: "3840x2160", size: "~400-800 MB", requiredTier: "pro" as SubscriptionTier },
    };
    return info[res];
  };

  const getTierBadgeColor = (tier: SubscriptionTier) => {
    const colors = {
      free: "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
      creator: "bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
      pro: "bg-pink-500/20 text-pink-600 dark:text-pink-400 border-pink-500/30",
      agency: "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
    };
    return colors[tier];
  };

  const getTierDisplayName = (tier: SubscriptionTier) => {
    const names = {
      free: "Free",
      creator: "Creator+",
      pro: "Pro+",
      agency: "Agency",
    };
    return names[tier];
  };

  const isResolutionLocked = (res: Resolution) => {
    const resInfo = getResolutionInfo(res);
    const tierHierarchy = { free: 0, creator: 1, pro: 2, agency: 3 };
    return tierHierarchy[userTier] < tierHierarchy[resInfo.requiredTier];
  };

  const filteredTemplates = getTemplatesByCategory(selectedCategory);

  return (
    <div className="space-y-6">
      {/* Avatar Selection */}
      <Card className="glass border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Select Avatar
          </CardTitle>
          <CardDescription>
            Choose an AI avatar to present your ad
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingReplicas ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : replicas.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No avatars available. Please check your API configuration.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {replicas.map((replica) => (
                <button
                  key={replica.replica_id}
                  onClick={() => setSelectedReplica(replica.replica_id)}
                  className={`glass rounded-lg p-4 border-2 transition-all hover:border-primary/50 ${
                    selectedReplica === replica.replica_id
                      ? "border-primary bg-primary/10"
                      : "border-border"
                  }`}
                  data-testid={`avatar-${replica.replica_id}`}
                >
                  <div className="aspect-square rounded-md bg-muted mb-2 flex items-center justify-center">
                    {replica.thumbnail_video_url ? (
                      <video
                        src={replica.thumbnail_video_url}
                        className="w-full h-full object-cover rounded-md"
                        muted
                        loop
                        playsInline
                      />
                    ) : (
                      <User className="w-12 h-12 text-muted-foreground" />
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">
                    {replica.replica_name || "Avatar"}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {replica.gender || "Neutral"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Template Selection */}
      <Card className="glass border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Script Templates
          </CardTitle>
          <CardDescription>
            Start with a proven template or write your own
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="category">Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger id="category" data-testid="select-category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleTemplateSelect(template.id)}
                className={`glass rounded-lg p-4 border text-left transition-all hover:border-primary/50 ${
                  selectedTemplate === template.id
                    ? "border-primary bg-primary/10"
                    : "border-border"
                }`}
                data-testid={`template-${template.id}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{template.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">{template.name}</h3>
                    <p className="text-xs text-muted-foreground">{template.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Quality Selector */}
      <Card className="glass border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" />
            Export Quality
          </CardTitle>
          <CardDescription>
            Choose the video resolution for your export
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["720p", "1080p", "4k"] as Resolution[]).map((res) => {
              const resInfo = getResolutionInfo(res);
              const isLocked = isResolutionLocked(res);
              const isSelected = resolution === res;

              return (
                <Tooltip key={res}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => !isLocked && setResolution(res)}
                      disabled={isLocked}
                      className={`glass rounded-lg p-4 border-2 transition-all text-left relative ${
                        isSelected
                          ? "border-primary bg-primary/10"
                          : isLocked
                          ? "border-border opacity-50 cursor-not-allowed"
                          : "border-border hover:border-primary/50"
                      }`}
                      data-testid={`resolution-${res}`}
                    >
                      {isLocked && (
                        <div className="absolute top-3 right-3">
                          <Lock className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">
                            {resInfo.label}
                          </h3>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getTierBadgeColor(resInfo.requiredTier)}`}
                        >
                          {getTierDisplayName(resInfo.requiredTier)}
                        </Badge>
                        <div className="space-y-1 text-xs text-muted-foreground">
                          <p>{resInfo.dimensions}</p>
                          <p>File size: {resInfo.size}</p>
                        </div>
                      </div>
                    </button>
                  </TooltipTrigger>
                  {isLocked && (
                    <TooltipContent>
                      <p>Upgrade to {getTierDisplayName(resInfo.requiredTier)} to unlock {resInfo.label}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Script Editor */}
      <Card className="glass border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" />
            Your Script
          </CardTitle>
          <CardDescription>
            Edit the template or write your own script (max ~150 words for best results)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="videoName">Video Name (Optional)</Label>
            <Input
              id="videoName"
              placeholder="My Awesome Ad Video"
              value={videoName}
              onChange={(e) => setVideoName(e.target.value)}
              data-testid="input-video-name"
            />
          </div>

          <div>
            <Label htmlFor="script">Script</Label>
            <Textarea
              id="script"
              placeholder="Enter your video script here... Keep it concise and engaging!"
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={8}
              className="font-mono"
              data-testid="textarea-script"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {script.split(' ').filter(Boolean).length} words • ~{Math.ceil(script.length / 10)} seconds
            </p>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !selectedReplica || !script.trim()}
            className="w-full"
            size="lg"
            data-testid="button-generate-video"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Video...
              </>
            ) : (
              <>
                <Video className="w-4 h-4 mr-2" />
                Generate Video
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <AlertDialog open={upgradeModal.isOpen} onOpenChange={(open) => setUpgradeModal({ ...upgradeModal, isOpen: open })}>
        <AlertDialogContent className="glass">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">Upgrade Required</AlertDialogTitle>
            <AlertDialogDescription className="space-y-4 text-base">
              <p className="text-foreground font-medium">{upgradeModal.message}</p>
              <div className="grid grid-cols-2 gap-4 p-4 glass rounded-lg border border-border">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Tier</p>
                  <Badge className={getTierBadgeColor(upgradeModal.currentTier || "free")}>
                    {getTierDisplayName(upgradeModal.currentTier || "free")}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Required Tier</p>
                  <Badge className={getTierBadgeColor(upgradeModal.requiredTier || "creator")}>
                    {getTierDisplayName(upgradeModal.requiredTier || "creator")}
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
