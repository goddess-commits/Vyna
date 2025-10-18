import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Trophy, Users, Clock, Trash2, MoreVertical, DollarSign, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useDeleteBounty } from "@/hooks/use-bounties";
import { useToast } from "@/hooks/use-toast";
import type { Bounty } from "@shared/schema";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|live\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
};

const getVimeoVideoId = (url: string): string => {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i;
  const match = url.match(regExp);
  return match ? match[1] : '';
};

interface FeedCardProps {
  bounty: Bounty;
  onExpand: (bounty: Bounty) => void;
}

export default function FeedCard({ bounty, onExpand }: FeedCardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteBounty = useDeleteBounty();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleExpand = () => {
    onExpand(bounty);
  };

  const handleDelete = async () => {
    try {
      await deleteBounty.mutateAsync(bounty.id);
      toast({
        title: "Bounty Deleted",
        description: "The bounty has been successfully removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete bounty. Please try again.",
        variant: "destructive",
      });
    }
    setIsDeleteDialogOpen(false);
  };

  const timeLeft = (expiryDate: Date) => {
    const timeDiff = new Date(expiryDate).getTime() - currentTime.getTime();
    
    if (timeDiff <= 0) return "EXPIRED";
    
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);
    
    return `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      className="relative backdrop-blur-2xl bg-surface/70 dark:bg-surface/70 rounded-xl border-2 border-white/10 dark:border-white/10 overflow-hidden group cursor-pointer shadow-2xl hover:shadow-2xl hover:border-primary/60 dark:hover:border-primary/60 transition-all"
      whileHover={{
        y: -4,
      }}
      transition={{
        duration: 0.25,
        ease: [0, 0, 0.2, 1],
      }}
      style={{
        willChange: 'transform',
      }}
      data-testid={`bounty-${bounty.id}`}
    >
      {/* Frosted Glass Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
      {/* Delete Menu */}
      <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg backdrop-blur-xl bg-background/50 hover:bg-primary/10 transition-colors border border-white/10"
              data-testid={`button-menu-${bounty.id}`}
            >
              <MoreVertical className="h-4 w-4 text-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="backdrop-blur-2xl bg-surface/90 border-2 border-white/10">
            <DropdownMenuItem
              className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
              onClick={() => setIsDeleteDialogOpen(true)}
              data-testid={`button-delete-${bounty.id}`}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Bounty
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Video Section */}
      <div className="relative p-4">
        <div className="aspect-video gradient-accent rounded-lg overflow-hidden relative">
        {bounty.videoUrl ? (
          <div className="w-full h-full relative">
            {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') || bounty.videoUrl.includes('youtube.com/live') ? (
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeVideoId(bounty.videoUrl)}`}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Bounty Video"
              />
            ) : bounty.videoUrl.includes('vimeo.com/') ? (
              <iframe
                src={`https://player.vimeo.com/video/${getVimeoVideoId(bounty.videoUrl)}`}
                className="w-full h-full"
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title="Bounty Video"
              />
            ) : (
              <motion.div
                className="w-full h-full bg-primary/20 flex items-center justify-center"
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-center text-white">
                  <Play className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm font-medium">Video Link</p>
                  <p className="text-xs opacity-80 mt-1 px-2 truncate max-w-[200px]">{bounty.videoUrl}</p>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <motion.div
            className="w-full h-full bg-primary/20 flex items-center justify-center"
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.25 }}
          >
            <div className="text-center text-white">
              <Trophy className="h-12 w-12 mx-auto mb-2" />
              <p className="text-sm font-medium">${bounty.prizePool}</p>
            </div>
          </motion.div>
        )}
        
        {/* Time Left Badge */}
        <div className="absolute top-3 left-3 backdrop-blur-xl bg-black/50 dark:bg-black/50 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg border-2 border-white/10">
          <Clock className="h-3 w-3" />
          <span className="tabular-nums">{timeLeft(bounty.expiryDate)}</span>
        </div>
        
        {/* Brand Badge */}
        <div className="absolute top-3 right-3 backdrop-blur-xl bg-black/50 dark:bg-black/50 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 shadow-lg border-2 border-white/10">
          <span data-testid={`text-brand-${bounty.id}`}>{bounty.brandName}</span>
          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            {bounty.brandLogo ? (
              <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
            ) : (
              <Trophy className="h-3 w-3 text-primary-foreground" />
            )}
          </div>
        </div>

        {/* Participants Badge */}
        <div className="absolute bottom-3 left-3 backdrop-blur-xl bg-black/50 dark:bg-black/50 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-lg border-2 border-white/10">
          <Users className="h-3 w-3" />
          <span data-testid={`text-participants-${bounty.id}`} className="tabular-nums">
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </div>

        </div>
      </div>

      {/* Content Section */}
      <div className="px-4 pb-4 pt-0 flex gap-4">
        {/* Left: Title and Description */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-base leading-tight line-clamp-1 mb-2" data-testid={`text-title-${bounty.id}`}>
            {bounty.title}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2" data-testid={`text-description-${bounty.id}`}>
            {bounty.description}
          </p>
        </div>

        {/* Right: Prize and Button */}
        <div className="flex flex-col gap-2 items-end justify-center">
          {/* Prize Pool Badge */}
          <div className="gradient-accent px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 text-white shadow-sm">
            <DollarSign className="h-3 w-3" />
            <span data-testid={`text-prize-${bounty.id}`} className="tabular-nums">{bounty.prizePool}</span>
          </div>

          {/* Start Button */}
          <Button
            onClick={handleExpand}
            size="sm"
            className="gradient-primary text-white hover:opacity-90 transition-opacity text-xs font-semibold rounded-full px-4 shadow-sm"
            data-testid={`button-expand-${bounty.id}`}
          >
            Start
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="backdrop-blur-2xl bg-surface/95 border-2 border-white/10">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">Delete Bounty</AlertDialogTitle>
            <AlertDialogDescription className="text-foreground/70">
              Are you sure you want to delete "{bounty.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border hover:bg-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive-hover text-destructive-foreground"
              disabled={deleteBounty.isPending}
              data-testid={`button-delete-confirm-${bounty.id}`}
            >
              {deleteBounty.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
