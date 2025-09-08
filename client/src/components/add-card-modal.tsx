import { useState } from "react";
import { motion } from "framer-motion";
import { X, Trophy, Upload, Video, Settings, User, DollarSign, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCreateBounty } from "@/hooks/use-bounties";
import { useToast } from "@/hooks/use-toast";

interface AddCardModalProps {
  onClose: () => void;
}

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
};

const getVimeoVideoId = (url: string): string => {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i;
  const match = url.match(regExp);
  return match ? match[1] : '';
};

export default function AddCardModal({ onClose }: AddCardModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [pointsPerAction, setPointsPerAction] = useState("1");
  const [expiryDate, setExpiryDate] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  
  const createBounty = useCreateBounty();
  const { toast } = useToast();

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const modalVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      y: 100 
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.8,
      y: 100,
      transition: {
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !description.trim() || !prizePool.trim() || !expiryDate || !brandName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const prizePoolNumber = parseFloat(prizePool.trim());
    if (isNaN(prizePoolNumber) || prizePoolNumber <= 0) {
      toast({
        title: "Validation Error",
        description: "Prize pool must be a valid positive number",
        variant: "destructive",
      });
      return;
    }

    const pointsNumber = parseInt(pointsPerAction);
    if (isNaN(pointsNumber) || pointsNumber <= 0) {
      toast({
        title: "Validation Error",
        description: "Points per action must be a valid positive number",
        variant: "destructive",
      });
      return;
    }

    const expiry = new Date(expiryDate);
    if (expiry <= new Date()) {
      toast({
        title: "Validation Error",
        description: "Expiry date must be in the future",
        variant: "destructive",
      });
      return;
    }

    try {
      const bountyData = {
        title: title.trim(),
        description: description.trim(),
        videoUrl: videoUrl.trim() || null,
        prizePool: prizePoolNumber.toString(),
        pointsPerAction: pointsNumber,
        expiryDate: expiryDate, // Send the string directly, schema will transform it
        maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
        brandName: brandName.trim(),
        brandLogo: brandLogo.trim() || null,
      };
      
      await createBounty.mutateAsync(bountyData as any);

      toast({
        title: "Success",
        description: "Bounty created successfully!",
      });

      onClose();
    } catch (error: any) {
      console.error("Bounty creation error:", error);
      let errorMessage = "Failed to create bounty. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
        if (error.response.data.errors) {
          console.error("Validation errors:", error.response.data.errors);
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
      data-testid="add-bounty-modal"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
      
      {/* Modal */}
      <motion.div
        className="relative w-[90vw] max-w-2xl bg-card rounded-xl shadow-2xl z-10"
        variants={modalVariants}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Trophy className="h-4 w-4 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-semibold text-foreground">Create New Bounty</h2>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-close-modal"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto">
            
            {/* Video Upload Section */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Video className="h-4 w-4 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Video Content</h3>
              </div>
              
              <div className="space-y-4">
                {/* Upload Zone with Video Preview */}
                <div className="border-2 border-dashed border-border rounded-lg transition-colors hover:border-primary/50 overflow-hidden">
                  {videoUrl ? (
                    /* Video Preview Inside Upload Zone */
                    <div className="aspect-video bg-secondary/20">
                      {videoUrl.includes('youtube.com/watch') || videoUrl.includes('youtu.be/') ? (
                        <iframe
                          src={`https://www.youtube.com/embed/${getYouTubeVideoId(videoUrl)}`}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Video Preview"
                        />
                      ) : videoUrl.includes('vimeo.com/') ? (
                        <iframe
                          src={`https://player.vimeo.com/video/${getVimeoVideoId(videoUrl)}`}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="autoplay; fullscreen; picture-in-picture"
                          allowFullScreen
                          title="Video Preview"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-secondary/50">
                          <div className="text-center text-muted-foreground">
                            <div className="text-sm font-medium mb-1">Video Preview</div>
                            <div className="text-xs">{videoUrl}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Empty Upload State */
                    <div className="p-8 bg-muted/20">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Upload className="h-6 w-6 text-primary" />
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-foreground">
                            Drop your video URL here or paste below
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Supports YouTube, Vimeo, and direct video links
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="videoUrl" className="text-sm font-medium text-foreground">
                    Video URL
                  </Label>
                  <Input
                    id="videoUrl"
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="mt-2"
                    data-testid="input-video-url"
                  />
                </div>
              </div>
            </div>

            {/* Bounty Details Section */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <Trophy className="h-4 w-4 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Bounty Details</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title" className="text-sm font-medium text-foreground">
                    Bounty Title *
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Create engaging social media content"
                    className="mt-2"
                    data-testid="input-title"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-foreground">
                    Description *
                  </Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what participants need to do to earn points and win prizes..."
                    rows={3}
                    className="mt-2 resize-none"
                    data-testid="input-description"
                  />
                </div>
              </div>
            </div>

            {/* Reward & Settings Section */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <Settings className="h-4 w-4 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Reward & Settings</h3>
              </div>
              
              <div className="space-y-4">
                {/* Prize Pool and Points per Action */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="prizePool" className="text-sm font-medium text-foreground flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      Prize Pool *
                    </Label>
                    <Input
                      id="prizePool"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={prizePool}
                      onChange={(e) => setPrizePool(e.target.value)}
                      placeholder="1000.00"
                      className="mt-2"
                      data-testid="input-prize-pool"
                    />
                  </div>

                  <div className="flex-1">
                    <Label htmlFor="pointsPerAction" className="text-sm font-medium text-foreground">
                      Points per Action
                    </Label>
                    <Input
                      id="pointsPerAction"
                      type="number"
                      min="1"
                      value={pointsPerAction}
                      onChange={(e) => setPointsPerAction(e.target.value)}
                      placeholder="10"
                      className="mt-2"
                      data-testid="input-points-per-action"
                    />
                  </div>
                </div>

                {/* Expiry Date and Max Participants */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="expiryDate" className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      Expiry Date *
                    </Label>
                    <Input
                      id="expiryDate"
                      type="datetime-local"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="mt-2"
                      data-testid="input-expiry-date"
                    />
                  </div>

                  <div className="flex-1">
                    <Label htmlFor="maxParticipants" className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Users className="h-4 w-4 text-purple-600" />
                      Max Participants
                    </Label>
                    <Input
                      id="maxParticipants"
                      type="number"
                      min="1"
                      value={maxParticipants}
                      onChange={(e) => setMaxParticipants(e.target.value)}
                      placeholder="Leave empty for unlimited"
                      className="mt-2"
                      data-testid="input-max-participants"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Brand Information Section */}
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <User className="h-4 w-4 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Brand Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="brandName" className="text-sm font-medium text-foreground">
                    Brand Name *
                  </Label>
                  <Input
                    id="brandName"
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Your Company Name"
                    className="mt-2"
                    data-testid="input-brand-name"
                  />
                </div>

                <div>
                  <Label htmlFor="brandLogo" className="text-sm font-medium text-foreground">
                    Brand Logo URL
                  </Label>
                  <Input
                    id="brandLogo"
                    type="url"
                    value={brandLogo}
                    onChange={(e) => setBrandLogo(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="mt-2"
                    data-testid="input-brand-logo"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createBounty.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-create"
              >
                {createBounty.isPending ? "Creating..." : "Create Bounty"}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
