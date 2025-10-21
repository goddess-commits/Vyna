import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { ImageProject, VideoProject, UserCredits } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Download, Trash2, Star, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import { Link } from "wouter";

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

export default function Studio() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"image" | "video">("image");
  
  // Image generation state
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedModel, setSelectedModel] = useState(AVAILABLE_MODELS[0].id);
  
  // Video generation state
  const [script, setScript] = useState("");
  const [selectedReplica, setSelectedReplica] = useState("");

  // Fetch user credits
  const { data: credits } = useQuery<UserCredits>({
    queryKey: ["/api/studio/credits"],
  });

  // Fetch user's image projects
  const { data: imageProjects = [], isLoading: imageProjectsLoading } = useQuery<ImageProject[]>({
    queryKey: ["/api/studio/projects"],
    refetchInterval: 5000, // Poll every 5 seconds for updates
  });

  // Fetch user's video projects
  const { data: videoProjects = [], isLoading: videoProjectsLoading } = useQuery<VideoProject[]>({
    queryKey: ["/api/studio/video/projects"],
    refetchInterval: 5000, // Poll every 5 seconds for updates
  });

  // Fetch stock replicas/avatars
  const { data: replicas = [] } = useQuery<any[]>({
    queryKey: ["/api/studio/replicas"],
  });

  // Generate image mutation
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
      toast({
        title: "Generation failed",
        description: error.message || "Failed to start image generation",
        variant: "destructive",
      });
    },
  });

  // Delete project mutation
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

  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/studio/projects/${id}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/projects"] });
    },
  });

  // Generate video mutation
  const generateVideoMutation = useMutation({
    mutationFn: async (data: { replicaId: string; script: string; videoName?: string }) => {
      return await apiRequest("POST", "/api/studio/video/generate", data);
    },
    onSuccess: () => {
      toast({
        title: "Video generation started!",
        description: "Your avatar video is being created. Check back in a few minutes.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/studio/credits"] });
      setScript("");
    },
    onError: (error: any) => {
      toast({
        title: "Generation failed",
        description: error.message || "Failed to start video generation",
        variant: "destructive",
      });
    },
  });

  // Delete video project mutation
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

  // Toggle video favorite mutation
  const toggleVideoFavoriteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("PATCH", `/api/studio/video/projects/${id}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/studio/video/projects"] });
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
    link.download = `vyna-${projectId}.png`;
    link.click();
  };

  const handleGenerateVideo = () => {
    if (!script.trim()) {
      toast({
        title: "Script required",
        description: "Please enter a script for the avatar to speak",
        variant: "destructive",
      });
      return;
    }

    if (!selectedReplica) {
      toast({
        title: "Avatar required",
        description: "Please select an avatar for your video",
        variant: "destructive",
      });
      return;
    }

    generateVideoMutation.mutate({
      replicaId: selectedReplica,
      script: script.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900">
      {/* Animated Background Orbs - hidden on mobile for performance */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none hidden sm:block" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-400/20 dark:bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-400/20 dark:bg-cyan-500/10 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-white/10 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              href="/" 
              className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity" 
              data-testid="link-home"
            >
              Vyna Studio
            </Link>
            <div className="flex items-center gap-4">
              <div className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-credits">
                Free Tier • {credits?.imageGenerationsCount || 0} images generated
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "image" | "video")} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/20 dark:bg-slate-800/20 backdrop-blur-md border border-white/20 dark:border-white/10 rounded-2xl p-1">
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
              {/* Left Column - Prompt Editor */}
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
                {/* Model Selector */}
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

                {/* Prompt Input */}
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

                {/* Negative Prompt Input */}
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

                {/* Generate Button */}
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

          {/* Right Column - Generation History */}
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
                        {/* Status Badge */}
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

                        {/* Image or Loading State */}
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

                        {/* Prompt */}
                        <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2" data-testid={`text-prompt-${project.id}`}>
                          {project.prompt}
                        </p>

                        {/* Metadata */}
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
              {/* Left Column - Video Form */}
              <div className="space-y-6">
                <Card className="backdrop-blur-xl bg-white/10 dark:bg-slate-900/10 border-2 border-white/10 dark:border-white/5 rounded-3xl shadow-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                      <VideoIcon className="w-5 h-5 text-cyan-500" />
                      Create AI Avatar Video
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-400">
                      Generate videos with realistic AI avatars
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Avatar Selector */}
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

                    {/* Script Input */}
                    <div className="space-y-2">
                      <Label htmlFor="script" className="text-slate-900 dark:text-white">
                        Script
                      </Label>
                      <Textarea
                        id="script"
                        placeholder="Hi, I'm excited to share this amazing product with you. It's going to change the way you work..."
                        value={script}
                        onChange={(e) => setScript(e.target.value)}
                        rows={6}
                        className="bg-white/50 dark:bg-slate-800/50 border-white/20 dark:border-white/10 resize-none"
                        data-testid="input-script"
                      />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Estimated duration: ~{Math.ceil(script.length / 10)} seconds
                      </p>
                    </div>

                    {/* Generate Button */}
                    <Button
                      onClick={handleGenerateVideo}
                      disabled={generateVideoMutation.isPending || !script.trim() || !selectedReplica}
                      className="w-full bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-700 hover:to-violet-700 text-white font-semibold py-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl"
                      size="lg"
                      data-testid="button-generate-video"
                    >
                      {generateVideoMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Starting Generation...
                        </>
                      ) : (
                        <>
                          <VideoIcon className="w-5 h-5 mr-2" />
                          Generate Video (Free)
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                      Video generation takes 2-5 minutes. Videos appear in history below.
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Video History */}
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
                            data-testid={`card-video-${project.id}`}
                          >
                            {/* Status Badge */}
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
                                data-testid={`status-video-${project.status}`}
                              >
                                {project.status}
                              </span>
                              <div className="flex gap-2">
                                {project.status === "completed" && (
                                  <>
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
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => window.open(project.videoUrl!, '_blank')}
                                      data-testid={`button-download-video-${project.id}`}
                                    >
                                      <Download className="w-4 h-4" />
                                    </Button>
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

                            {/* Video or Loading State */}
                            {project.status === "completed" && project.videoUrl ? (
                              <video
                                src={project.videoUrl}
                                controls
                                className="w-full rounded-xl"
                                data-testid={`video-result-${project.id}`}
                              />
                            ) : project.status === "processing" || project.status === "pending" ? (
                              <div className="w-full h-48 bg-slate-200/50 dark:bg-slate-700/50 rounded-xl flex flex-col items-center justify-center gap-2">
                                <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                                <p className="text-xs text-slate-500 dark:text-slate-400">Processing video...</p>
                              </div>
                            ) : project.status === "failed" ? (
                              <div className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <p className="text-sm text-red-700 dark:text-red-300">
                                  {project.errorMessage || "Generation failed"}
                                </p>
                              </div>
                            ) : null}

                            {/* Script */}
                            <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2" data-testid={`text-script-${project.id}`}>
                              {project.prompt}
                            </p>

                            {/* Metadata */}
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                              <span className="text-cyan-600 dark:text-cyan-400 font-medium">FREE</span>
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
  );
}
