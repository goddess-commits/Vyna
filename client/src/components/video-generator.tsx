import { useState } from "react";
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
import { Loader2, Sparkles, Video, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AD_TEMPLATES, TEMPLATE_CATEGORIES, getTemplatesByCategory } from "@/lib/ad-templates";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface StockReplica {
  replica_id: string;
  replica_name: string;
  gender: string;
  thumbnail_video_url?: string;
}

export default function VideoGenerator() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [script, setScript] = useState("");
  const [videoName, setVideoName] = useState("");
  const [selectedReplica, setSelectedReplica] = useState<string>("");
  const { toast } = useToast();

  // Fetch available avatars
  const { data: replicas = [], isLoading: loadingReplicas } = useQuery<StockReplica[]>({
    queryKey: ["/api/studio/replicas"],
  });

  // Video generation mutation
  const generateMutation = useMutation({
    mutationFn: async (data: { replicaId: string; script: string; videoName: string }) => {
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
      toast({
        title: "Generation failed",
        description: error.message || "Failed to start video generation",
        variant: "destructive",
      });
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
    });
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
    </div>
  );
}
