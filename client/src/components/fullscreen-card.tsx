import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Bookmark, Share2, Trophy, Users, Calendar, DollarSign, Play } from "lucide-react";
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

interface FullscreenCardProps {
  bounty: Bounty;
  onClose: () => void;
}

export default function FullscreenCard({ bounty, onClose }: FullscreenCardProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const cardVariants = {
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
      className="fixed inset-0 z-50 flex items-center justify-center"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
      data-testid="fullscreen-overlay"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
      
      {/* Card */}
      <motion.div
        className="relative w-[98vw] max-w-none max-h-[98vh] bg-card rounded-lg shadow-2xl overflow-hidden z-10 m-2"
        variants={cardVariants}
        onClick={(e) => e.stopPropagation()}
        data-testid={`fullscreen-bounty-${bounty.id}`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-card/80 backdrop-blur-xl border-b border-border p-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-close-fullscreen"
            >
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </Button>
            <span className="font-medium text-foreground">Bounty Details</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-bookmark"
            >
              <Bookmark className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-share-fullscreen"
            >
              <Share2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(98vh-80px)]">
          <div className="p-6">
            {/* Video Section */}
            {bounty.videoUrl && (
              <div className="aspect-video rounded-xl overflow-hidden mb-6 shadow-lg">
                {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${getYouTubeVideoId(bounty.videoUrl)}`}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Bounty Instructions Video"
                  />
                ) : bounty.videoUrl.includes('vimeo.com/') ? (
                  <iframe
                    src={`https://player.vimeo.com/video/${getVimeoVideoId(bounty.videoUrl)}`}
                    className="w-full h-full"
                    frameBorder="0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    title="Bounty Instructions Video"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <div className="text-center text-white">
                      <Play className="h-16 w-16 mx-auto mb-4" />
                      <p className="text-lg font-medium">Bounty Instructions Video</p>
                      <a 
                        href={bounty.videoUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm opacity-80 mt-2 block hover:opacity-100 underline"
                      >
                        {bounty.videoUrl}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Brand and Title */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                {bounty.brandLogo ? (
                  <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <Trophy className="h-6 w-6 text-primary-foreground" />
                )}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-2" data-testid={`text-fullscreen-title-${bounty.id}`}>
                  {bounty.title}
                </h1>
                <p className="text-muted-foreground text-sm" data-testid={`text-fullscreen-brand-${bounty.id}`}>
                  {bounty.brandName} · {bounty.pointsPerAction} points per action
                </p>
              </div>
            </div>

            {/* Bounty Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-secondary/50 rounded-lg">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-green-500 mb-1">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-semibold">${bounty.prizePool}</span>
                </div>
                <p className="text-xs text-muted-foreground">Prize Pool</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                  <Users className="h-4 w-4" />
                  <span className="font-semibold">
                    {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Participants</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-orange-500 mb-1">
                  <Calendar className="h-4 w-4" />
                  <span className="font-semibold">{timeLeft(bounty.expiryDate)}</span>
                </div>
                <p className="text-xs text-muted-foreground">Time Left</p>
              </div>
            </div>

            {/* Description */}
            <div className="prose prose-sm max-w-none mb-8">
              <h3 className="text-lg font-semibold text-foreground mb-3">Bounty Description</h3>
              <p className="text-foreground leading-relaxed" data-testid={`text-fullscreen-description-${bounty.id}`}>
                {bounty.description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-4 py-6 border-t border-border">
              <Button
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid={`button-join-bounty-${bounty.id}`}
              >
                <Trophy className="h-4 w-4" />
                <span className="font-medium">Join Bounty</span>
              </Button>
              <Button
                variant="outline"
                className="flex items-center gap-2 px-6 py-3"
                data-testid={`button-leaderboard-${bounty.id}`}
              >
                <Users className="h-4 w-4" />
                <span className="font-medium">View Leaderboard</span>
              </Button>
            </div>

            {/* Leaderboard Section */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-foreground mb-4">Leaderboard</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      1
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">@topperformer</p>
                      <p className="text-xs text-muted-foreground">150 actions completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">1,500 pts</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      2
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">@runner_up</p>
                      <p className="text-xs text-muted-foreground">120 actions completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">1,200 pts</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      3
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">@third_place</p>
                      <p className="text-xs text-muted-foreground">95 actions completed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">950 pts</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
