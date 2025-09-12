import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Expand, Trophy, Users, Calendar, DollarSign, Play, Clock, Trash2, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useDeleteBounty } from "@/hooks/use-bounties";
import { useToast } from "@/hooks/use-toast";
import type { Bounty } from "@shared/schema";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  // Handle multiple YouTube URL formats including live streams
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
      className="bg-card rounded-xl shadow-sm border border-border relative overflow-hidden group cursor-pointer"
      whileHover={{
        y: -2,
        boxShadow: "0 8px 25px rgba(0, 122, 255, 0.15)",
      }}
      transition={{
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      data-testid={`bounty-${bounty.id}`}
    >
      {/* Delete Menu */}
      <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 bg-background/80 backdrop-blur-sm hover:bg-background/90"
              data-testid={`button-menu-${bounty.id}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={() => setIsDeleteDialogOpen(true)}
              data-testid={`button-delete-${bounty.id}`}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Bounty
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Video Section - With Padding */}
      <div className="p-3">
        <div className="aspect-video bg-gradient-to-br from-primary to-accent rounded-lg overflow-hidden relative">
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
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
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
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="text-center text-white">
              <Trophy className="h-12 w-12 mx-auto mb-2" />
              <p className="text-sm font-medium">${bounty.prizePool}</p>
            </div>
          </motion.div>
        )}
        <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {timeLeft(bounty.expiryDate)}
        </div>
        
        {/* Brand Name and Logo - Top Right */}
        <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-2">
          <span data-testid={`text-brand-${bounty.id}`}>{bounty.brandName}</span>
          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            {bounty.brandLogo ? (
              <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
            ) : (
              <Trophy className="h-3 w-3 text-primary-foreground" />
            )}
          </div>
        </div>

        {/* Participants Count - Bottom Left */}
        <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
          <Users className="h-3 w-3" />
          <span data-testid={`text-participants-${bounty.id}`}>
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </div>


        </div>
      </div>

      {/* Content Section Below Video */}
      <div className="p-4 pt-1 flex gap-4">
        {/* Left: Title and Description (3/4) */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-lg leading-tight line-clamp-1 mb-2 h-7 tracking-tight" data-testid={`text-title-${bounty.id}`}>
            {bounty.title}
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 h-10" data-testid={`text-description-${bounty.id}`}>
            {bounty.description}
          </p>
        </div>

        {/* Right: Prize Pool and Button (1/4) */}
        <div className="w-1/4 flex flex-col gap-2 items-end">
          {/* Prize Pool */}
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
            <DollarSign className="h-3 w-3" />
            <span data-testid={`text-prize-${bounty.id}`}>${bounty.prizePool}</span>
          </div>

          {/* Start Bounty Button */}
          <Button
            onClick={handleExpand}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 text-xs font-medium w-full"
            data-testid={`button-expand-${bounty.id}`}
          >
            Start Bounty
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Bounty</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{bounty.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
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
