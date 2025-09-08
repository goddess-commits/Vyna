import { useState } from "react";
import { motion } from "framer-motion";
import { X, Trophy, Upload, Video, Settings, User, DollarSign, Calendar, Users, ChevronLeft, ChevronRight, Check } from "lucide-react";
import VideoRecorder from "./video-recorder";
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
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [prizePool, setPrizePool] = useState("");
  const [pointsPerAction, setPointsPerAction] = useState("1");
  const [expiryDate, setExpiryDate] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [explanationVideoUrl, setExplanationVideoUrl] = useState("");
  
  const createBounty = useCreateBounty();
  const { toast } = useToast();

  const steps = [
    { number: 1, title: "Video Content", icon: Video, color: "blue" },
    { number: 2, title: "Brand Information", icon: User, color: "purple" },
    { number: 3, title: "Bounty Details", icon: Trophy, color: "green" },
    { number: 4, title: "Reward & Checkout", icon: DollarSign, color: "orange" }
  ];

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

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1: // Video Content - optional
        return true;
      case 2: // Brand Information
        if (!brandName.trim()) {
          toast({
            title: "Required Field",
            description: "Please enter your brand name",
            variant: "destructive",
          });
          return false;
        }
        return true;
      case 3: // Bounty Details
        if (!title.trim() || !description.trim()) {
          toast({
            title: "Required Fields",
            description: "Please fill in bounty title and description",
            variant: "destructive",
          });
          return false;
        }
        return true;
      case 4: // Reward & Checkout
        if (!prizePool.trim() || !expiryDate) {
          toast({
            title: "Required Fields",
            description: "Please fill in prize pool and expiry date",
            variant: "destructive",
          });
          return false;
        }
        
        const prizePoolNumber = parseFloat(prizePool.trim());
        if (isNaN(prizePoolNumber) || prizePoolNumber <= 0) {
          toast({
            title: "Invalid Prize Pool",
            description: "Prize pool must be a valid positive number",
            variant: "destructive",
          });
          return false;
        }

        const expiry = new Date(expiryDate);
        if (expiry <= new Date()) {
          toast({
            title: "Invalid Date",
            description: "Expiry date must be in the future",
            variant: "destructive",
          });
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateCurrentStep()) return;

    const pointsNumber = parseInt(pointsPerAction);
    if (isNaN(pointsNumber) || pointsNumber <= 0) {
      toast({
        title: "Validation Error",
        description: "Points per action must be a valid positive number",
        variant: "destructive",
      });
      return;
    }

    try {
      const bountyData = {
        title: title.trim(),
        description: description.trim(),
        videoUrl: videoUrl.trim() || null,
        explanationVideoUrl: explanationVideoUrl.trim() || null,
        prizePool: parseFloat(prizePool.trim()).toString(),
        pointsPerAction: pointsNumber,
        expiryDate: expiryDate,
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
        className="relative w-[90vw] max-w-lg bg-background border border-border rounded-lg shadow-lg z-10"
        variants={modalVariants}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-muted rounded-md flex items-center justify-center">
                <Trophy className="h-3 w-3 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-medium text-foreground">Create New Bounty</h2>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="w-6 h-6 rounded-md hover:bg-muted"
              data-testid="button-close-modal"
            >
              <X className="h-3 w-3 text-muted-foreground" />
            </Button>
          </div>

          {/* Progress Stepper */}
          <div className="mb-6">
            <div className="flex items-center justify-between relative">
              {/* Progress Line */}
              <div className="absolute top-3 left-0 right-0 h-px bg-border">
                <div 
                  className="h-full bg-green-500 transition-all duration-500 ease-out"
                  style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                />
              </div>
              
              {/* Steps */}
              {steps.map((step, index) => {
                const isCompleted = currentStep > step.number;
                const isCurrent = currentStep === step.number;
                const IconComponent = step.icon;
                
                return (
                  <div key={step.number} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        isCompleted
                          ? 'bg-green-500 border-green-500 text-white'
                          : isCurrent
                          ? 'bg-background border-green-500 text-green-500'
                          : 'bg-background border-border text-muted-foreground'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <IconComponent className="h-3 w-3" />
                      )}
                    </div>
                    <span className={`text-xs mt-1 transition-colors ${
                      isCurrent ? 'text-green-500 font-medium' : 'text-muted-foreground'
                    }`}>
                      {step.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form Content */}
          <div className="min-h-[300px] max-h-[60vh] overflow-y-auto">
            {/* Step 1: Video Content */}
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-medium text-foreground mb-1">Video Content</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Add videos to showcase your bounty and explain the challenge
                  </p>
                </div>

                {/* Explanation Video Recorder */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <h4 className="text-sm font-medium text-foreground">Explanation Video</h4>
                    <span className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">Revolutionary PiP Feature</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    Record a personal video explaining your bounty. This will appear as picture-in-picture overlay for participants.
                  </p>
                  <VideoRecorder 
                    onVideoRecorded={(blob) => {
                      console.log('Video recorded:', blob);
                    }}
                    onVideoUploaded={(url) => {
                      setExplanationVideoUrl(url);
                      toast({
                        title: "Success!",
                        description: "Explanation video uploaded successfully!",
                      });
                    }}
                    maxDurationSeconds={120}
                  />
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 my-6">
                  <div className="flex-1 h-px bg-border"></div>
                  <span className="text-xs text-muted-foreground">OR</span>
                  <div className="flex-1 h-px bg-border"></div>
                </div>

                {/* Content Video URL */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <h4 className="text-sm font-medium text-foreground">Content Video (Optional)</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">
                    Add a main content video that participants will interact with (YouTube, Vimeo, etc.)
                  </p>
                </div>

                <div className="border border-dashed border-border rounded-md transition-colors hover:border-foreground/30 overflow-hidden">
                  {videoUrl ? (
                    <div className="aspect-video bg-muted/20">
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
                        <div className="w-full h-full flex items-center justify-center bg-muted/30">
                          <div className="text-center text-muted-foreground">
                            <div className="text-xs font-medium mb-1">Video Preview</div>
                            <div className="text-xs opacity-60">{videoUrl}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 bg-muted/10">
                      <div className="text-center">
                        <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mx-auto mb-3">
                          <Upload className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm text-foreground">
                            Drop your video URL here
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
                  <Label htmlFor="videoUrl" className="text-xs text-muted-foreground">
                    Video URL
                  </Label>
                  <Input
                    id="videoUrl"
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=... (optional)"
                    className="mt-1 text-sm"
                    data-testid="input-video-url"
                  />
                </div>
              </motion.div>
            )}

            {/* Step 2: Brand Information */}
            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-medium text-foreground mb-1">Brand Information</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Tell participants about your brand and company
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="brandName" className="text-xs text-muted-foreground">
                      Brand Name *
                    </Label>
                    <Input
                      id="brandName"
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Your Company Name"
                      className="mt-1 text-sm"
                      data-testid="input-brand-name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="brandLogo" className="text-xs text-muted-foreground">
                      Brand Logo URL
                    </Label>
                    <Input
                      id="brandLogo"
                      type="url"
                      value={brandLogo}
                      onChange={(e) => setBrandLogo(e.target.value)}
                      placeholder="https://example.com/logo.png (optional)"
                      className="mt-1 text-sm"
                      data-testid="input-brand-logo"
                    />
                  </div>

                  {brandLogo && (
                    <div className="mt-3 p-3 border border-border rounded-md">
                      <div className="text-xs text-muted-foreground mb-2">Logo Preview</div>
                      <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center overflow-hidden">
                        <img
                          src={brandLogo}
                          alt="Brand Logo"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Bounty Details */}
            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-medium text-foreground mb-1">Bounty Details</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Define what participants need to do to complete your bounty
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="title" className="text-xs text-muted-foreground">
                      Bounty Title *
                    </Label>
                    <Input
                      id="title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Create engaging social media content"
                      className="mt-1 text-sm"
                      data-testid="input-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-xs text-muted-foreground">
                      Description *
                    </Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what participants need to do to earn points and win prizes..."
                      rows={3}
                      className="mt-1 resize-none text-sm"
                      data-testid="input-description"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 4: Reward & Checkout */}
            {currentStep === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-3">
                  {/* Prize Pool and Points per Action */}
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Label htmlFor="prizePool" className="text-xs text-muted-foreground">
                        Prize Pool *
                      </Label>
                      <div className="relative mt-1">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="prizePool"
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={prizePool}
                          onChange={(e) => setPrizePool(e.target.value)}
                          placeholder="1000.00"
                          className="pl-10 text-sm"
                          data-testid="input-prize-pool"
                        />
                      </div>
                    </div>

                    <div className="flex-1">
                      <Label htmlFor="pointsPerAction" className="text-xs text-muted-foreground">
                        Points per Action
                      </Label>
                      <div className="relative mt-1">
                        <Trophy className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="pointsPerAction"
                          type="number"
                          min="1"
                          value={pointsPerAction}
                          onChange={(e) => setPointsPerAction(e.target.value)}
                          placeholder="10"
                          className="pl-10 text-sm"
                          data-testid="input-points-per-action"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expiry Date and Max Participants */}
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Label htmlFor="expiryDate" className="text-xs text-muted-foreground">
                        Expiry Date *
                      </Label>
                      <div className="relative mt-1">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="expiryDate"
                          type="datetime-local"
                          value={expiryDate}
                          onChange={(e) => setExpiryDate(e.target.value)}
                          className="pl-10 text-sm w-full"
                          style={{ width: '100%', minWidth: '0' }}
                          data-testid="input-expiry-date"
                        />
                      </div>
                    </div>

                    <div className="flex-1">
                      <Label htmlFor="maxParticipants" className="text-xs text-muted-foreground">
                        Max Participants
                      </Label>
                      <div className="relative mt-1">
                        <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="maxParticipants"
                          type="number"
                          min="1"
                          value={maxParticipants}
                          onChange={(e) => setMaxParticipants(e.target.value)}
                          placeholder="Unlimited"
                          className="pl-10 text-sm w-full"
                          data-testid="input-max-participants"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mt-4 p-3 border border-border rounded-md">
                    <h4 className="text-sm font-medium text-foreground mb-2">Bounty Summary</h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Title:</span>
                        <span className="text-foreground">{title || 'Not set'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Brand:</span>
                        <span className="text-foreground">{brandName || 'Not set'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Prize Pool:</span>
                        <span className="text-foreground font-medium">
                          {prizePool ? `$${prizePool}` : 'Not set'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Fees:</span>
                        <div className="flex items-center gap-2">
                          <span className="bg-green-600 text-white px-1.5 py-0.5 rounded-full text-xs">
                            5%
                          </span>
                          <span className="text-foreground">
                            {prizePool ? `$${(parseFloat(prizePool) * 0.05).toFixed(2)}` : 'Not set'}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="text-foreground font-medium">
                          {prizePool ? `$${(parseFloat(prizePool) * 1.05).toFixed(2)}` : 'Not set'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Expires:</span>
                        <span className="text-foreground">
                          {expiryDate ? new Date(expiryDate).toLocaleDateString() : 'Not set'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-2 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="px-3 text-xs"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            
            <div className="flex-1" />
            
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
                className="px-3 text-xs"
                data-testid="button-previous"
              >
                <ChevronLeft className="h-3 w-3 mr-1" />
                Previous
              </Button>
            )}
            
            {currentStep < steps.length ? (
              <Button
                type="button"
                onClick={handleNext}
                className="px-3 text-xs bg-foreground text-background hover:bg-foreground/90"
                data-testid="button-next"
              >
                Next
                <ChevronRight className="h-3 w-3 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={createBounty.isPending}
                className="px-3 text-xs bg-foreground text-background hover:bg-foreground/90"
                data-testid="button-create"
              >
                {createBounty.isPending ? "Creating..." : "Create Bounty"}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
