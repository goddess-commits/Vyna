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
      className="bg-card rounded-xl shadow-sm border border-border relative overflow-hidden group cursor-pointer aspect-video"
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
      {/* Video Section - Full Width */}
      <div className="w-full h-full bg-gradient-to-br from-primary to-accent rounded-xl overflow-hidden relative">
        {bounty.videoUrl ? (
          <div className="w-full h-full relative">
            {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') ? (
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeVideoId(bounty.videoUrl)}`}
                className="absolute inset-0"
                style={{ 
                  width: '130%', 
                  height: '130%',
                  left: '-15%',
                  top: '-15%'
                }}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title="Bounty Video"
              />
            ) : bounty.videoUrl.includes('vimeo.com/') ? (
              <iframe
                src={`https://player.vimeo.com/video/${getVimeoVideoId(bounty.videoUrl)}`}
                className="absolute inset-0"
                style={{ 
                  width: '130%', 
                  height: '130%',
                  left: '-15%',
                  top: '-15%'
                }}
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
        
        {/* Brand Logo and Name - Top Right */}
        <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-2">
          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            {bounty.brandLogo ? (
              <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
            ) : (
              <Trophy className="h-3 w-3 text-primary-foreground" />
            )}
          </div>
          <span data-testid={`text-brand-${bounty.id}`}>{bounty.brandName}</span>
        </div>

        {/* Participants Count - Bottom Left */}
        <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1">
          <Users className="h-3 w-3" />
          <span data-testid={`text-participants-${bounty.id}`}>
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </div>

        {/* Prize Pool - Bottom Center */}
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-green-600/80 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
          <DollarSign className="h-4 w-4" />
          <span data-testid={`text-prize-${bounty.id}`}>${bounty.prizePool}</span>
        </div>

        {/* Start Bounty Button - Bottom Right */}
        <div className="absolute bottom-2 right-2">
          <Button
            onClick={handleExpand}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 text-xs font-medium px-3 py-1"
            data-testid={`button-expand-${bounty.id}`}
          >
            Start Bounty
          </Button>
        </div>

        {/* Title and Description - Above Bottom Overlays */}
        <div className="absolute bottom-12 left-2 right-2 bg-gradient-to-t from-black/60 to-transparent p-3 rounded-lg">
          <h3 className="font-bold text-white text-base leading-tight line-clamp-2 mb-2" data-testid={`text-title-${bounty.id}`}>
            {bounty.title}
          </h3>
          <p className="text-white/80 text-sm leading-relaxed line-clamp-2" data-testid={`text-description-${bounty.id}`}>
            {bounty.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
