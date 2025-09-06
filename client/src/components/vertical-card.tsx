import { useState } from "react";
import { Clock, Users, DollarSign, Trophy, Heart, MessageCircle, Share, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import type { Bounty } from "@shared/schema";

interface VerticalCardProps {
  bounty: Bounty;
  onExpand: (bounty: Bounty) => void;
}

const timeLeft = (expiryDate: string) => {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diff = expiry.getTime() - now.getTime();

  if (diff <= 0) return "Expired";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export default function VerticalCard({ bounty, onExpand }: VerticalCardProps) {
  const [isLiked, setIsLiked] = useState(false);

  const handleExpand = () => {
    onExpand(bounty);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0">
        {bounty.videoUrl ? (
          <div className="w-full h-full relative">
            {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') ? (
              <iframe
                src={`https://www.youtube.com/embed/${
                  bounty.videoUrl.includes('youtu.be/') 
                    ? bounty.videoUrl.split('youtu.be/')[1] 
                    : bounty.videoUrl.split('v=')[1]?.split('&')[0]
                }?autoplay=1&mute=1&loop=1&playlist=${
                  bounty.videoUrl.includes('youtu.be/') 
                    ? bounty.videoUrl.split('youtu.be/')[1] 
                    : bounty.videoUrl.split('v=')[1]?.split('&')[0]
                }&controls=0&showinfo=0&rel=0&modestbranding=1`}
                className="w-full h-full object-cover"
                allow="autoplay; encrypted-media"
                allowFullScreen
                title={bounty.title}
              />
            ) : (
              <video
                src={bounty.videoUrl}
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
              />
            )}
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <div className="text-center text-white">
              <Play className="h-20 w-20 mx-auto mb-4" />
              <p className="text-xl font-bold">No Video</p>
            </div>
          </div>
        )}
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />

      {/* Top Overlay - Timer */}
      <div className="absolute top-6 left-4 bg-black/60 text-white px-3 py-2 rounded-full flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-mono">{timeLeft(bounty.expiryDate)}</span>
      </div>

      {/* Top Right - Brand */}
      <div className="absolute top-6 right-4 bg-black/60 text-white px-3 py-2 rounded-full flex items-center gap-2">
        <span className="text-sm font-medium">{bounty.brandName}</span>
        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          {bounty.brandLogo ? (
            <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
          ) : (
            <Trophy className="h-3 w-3 text-primary-foreground" />
          )}
        </div>
      </div>

      {/* Right Side Actions - TikTok Style */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6">
        {/* Like Button */}
        <motion.button
          className="flex flex-col items-center"
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsLiked(!isLiked)}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
            isLiked ? 'bg-red-500' : 'bg-black/60'
          }`}>
            <Heart className={`h-6 w-6 ${isLiked ? 'text-white fill-white' : 'text-white'}`} />
          </div>
          <span className="text-white text-xs mt-1 font-medium">128</span>
        </motion.button>

        {/* Comment Button */}
        <motion.button
          className="flex flex-col items-center"
          whileTap={{ scale: 0.9 }}
        >
          <div className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <span className="text-white text-xs mt-1 font-medium">42</span>
        </motion.button>

        {/* Share Button */}
        <motion.button
          className="flex flex-col items-center"
          whileTap={{ scale: 0.9 }}
        >
          <div className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center">
            <Share className="h-6 w-6 text-white" />
          </div>
          <span className="text-white text-xs mt-1 font-medium">15</span>
        </motion.button>

        {/* Participants */}
        <motion.button
          className="flex flex-col items-center"
          whileTap={{ scale: 0.9 }}
        >
          <div className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center">
            <Users className="h-6 w-6 text-white" />
          </div>
          <span className="text-white text-xs mt-1 font-medium">
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </motion.button>
      </div>

      {/* Bottom Content */}
      <div className="absolute bottom-6 left-4 right-20 text-white">
        {/* Title */}
        <h2 className="text-xl font-bold mb-2 leading-tight" data-testid={`vertical-title-${bounty.id}`}>
          {bounty.title}
        </h2>
        
        {/* Description */}
        <p className="text-sm opacity-90 mb-4 leading-relaxed line-clamp-3" data-testid={`vertical-description-${bounty.id}`}>
          {bounty.description}
        </p>

        {/* Prize Pool and Action */}
        <div className="flex items-center justify-between">
          <div className="bg-green-500/20 text-green-300 px-3 py-2 rounded-full flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="font-bold" data-testid={`vertical-prize-${bounty.id}`}>
              ${bounty.prizePool}
            </span>
          </div>
          
          <Button
            onClick={handleExpand}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 rounded-full font-medium transition-all duration-200"
            data-testid={`vertical-start-${bounty.id}`}
          >
            Start Bounty
          </Button>
        </div>
      </div>
    </div>
  );
}