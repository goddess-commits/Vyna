import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Expand, Trophy, Users, Calendar, DollarSign, Play, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Bounty } from "@shared/schema";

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

interface FeedCardProps {
  bounty: Bounty;
  onExpand: (bounty: Bounty) => void;
}

export default function FeedCard({ bounty, onExpand }: FeedCardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleExpand = () => {
    onExpand(bounty);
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
      {/* Video Section - With Padding */}
      <div className="p-2 sm:p-3 md:p-4">
        <div className="aspect-video bg-gradient-to-br from-primary to-accent rounded-lg overflow-hidden relative">
        {bounty.videoUrl ? (
          <div className="w-full h-full relative">
            {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') ? (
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
        <div className="absolute top-1 left-1 sm:top-2 sm:left-2 bg-black/50 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs font-medium flex items-center gap-1">
          <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          <span className="hidden sm:inline">{timeLeft(bounty.expiryDate)}</span>
        </div>
        
        {/* Brand Name and Logo - Top Right */}
        <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-black/50 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs font-medium flex items-center gap-1 sm:gap-2">
          <span className="hidden sm:inline truncate max-w-[80px] md:max-w-none" data-testid={`text-brand-${bounty.id}`}>{bounty.brandName}</span>
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            {bounty.brandLogo ? (
              <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
            ) : (
              <Trophy className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-primary-foreground" />
            )}
          </div>
        </div>

        {/* Participants Count - Bottom Left */}
        <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-black/50 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs font-medium flex items-center gap-1">
          <Users className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
          <span data-testid={`text-participants-${bounty.id}`}>
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </div>


        </div>
      </div>

      {/* Content Section Below Video */}
      <div className="p-3 sm:p-4 pt-1 sm:pt-2 flex gap-2 sm:gap-4">
        {/* Left: Title and Description (3/4) */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-foreground text-sm sm:text-base leading-tight line-clamp-1 mb-1 sm:mb-2 h-5 sm:h-6" data-testid={`text-title-${bounty.id}`}>
            {bounty.title}
          </h3>
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed line-clamp-2 h-8 sm:h-10" data-testid={`text-description-${bounty.id}`}>
            {bounty.description}
          </p>
        </div>

        {/* Right: Prize Pool and Button (1/4) */}
        <div className="w-1/4 sm:w-1/3 md:w-1/4 flex flex-col gap-1 sm:gap-2 items-end">
          {/* Prize Pool */}
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-xs font-bold flex items-center gap-0.5 sm:gap-1">
            <DollarSign className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            <span className="text-xs" data-testid={`text-prize-${bounty.id}`}>${bounty.prizePool}</span>
          </div>

          {/* Start Bounty Button */}
          <Button
            onClick={handleExpand}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 text-xs font-medium w-full h-7 sm:h-8 px-2"
            data-testid={`button-expand-${bounty.id}`}
          >
            <span className="hidden sm:inline">Start Bounty</span>
            <span className="sm:hidden">Start</span>
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
