import { useState, useEffect } from "react";
import { Clock, Users, DollarSign, Trophy, Play, Coins, Crown, Timer, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import type { Bounty } from "@shared/schema";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  // Handle multiple YouTube URL formats including live streams
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|live\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : '';
};

interface VerticalCardProps {
  bounty: Bounty;
  onExpand: (bounty: Bounty) => void;
}

const timeLeft = (expiryDate: Date, currentTime: Date) => {
  const expiry = new Date(expiryDate);
  const diff = expiry.getTime() - currentTime.getTime();

  if (diff <= 0) return "Expired";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export default function VerticalCard({ bounty, onExpand }: VerticalCardProps) {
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

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* Video Background */}
      <div className="absolute inset-0">
        {bounty.videoUrl ? (
          <div className="w-full h-full relative">
            {bounty.videoUrl.includes('youtube.com/watch') || bounty.videoUrl.includes('youtu.be/') || bounty.videoUrl.includes('youtube.com/live') ? (
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeVideoId(bounty.videoUrl)}?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&fs=0&disablekb=1`}
                className="w-full h-full"
                style={{ border: 'none' }}
                allow="autoplay; encrypted-media; fullscreen"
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
                controls={false}
                onLoadedData={(e) => {
                  const video = e.target as HTMLVideoElement;
                  video.play().catch(() => {
                    // Autoplay failed, that's ok - user can tap to play
                  });
                }}
              />
            )}
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <motion.div 
              className="text-center text-white"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <Play className="h-20 w-20 mx-auto mb-4" />
              <p className="text-xl font-bold">Video Preview</p>
              <p className="text-sm opacity-80 mt-2">Tap to view details</p>
            </motion.div>
          </div>
        )}
      </div>

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />

      {/* Top Overlay - Timer */}
      <div className="absolute top-6 left-4 bg-black/60 text-white px-3 py-2 rounded-full flex items-center gap-2">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-mono">{timeLeft(bounty.expiryDate, currentTime)}</span>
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

      {/* Right Side Actions - Premium Bounty Focused */}
      <div className="absolute right-4 bottom-32 flex flex-col items-center gap-5">
        {/* Start Bounty Button */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          onClick={handleExpand}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-primary via-primary to-blue-600 rounded-full flex items-center justify-center shadow-2xl border-2 border-white/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
            <Play className="h-8 w-8 text-white relative z-10 ml-0.5" />
            <div className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/10 transition-all duration-300" />
          </div>
          <span className="text-white text-xs mt-2 font-bold tracking-wide">START</span>
        </motion.button>

        {/* Prize Pool */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 via-green-500 to-green-600 rounded-full flex items-center justify-center shadow-xl border border-white/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
            <Coins className="h-6 w-6 text-white relative z-10" />
            <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full opacity-80" />
          </div>
          <span className="text-white text-xs mt-1.5 font-semibold">${bounty.prizePool}</span>
        </motion.button>

        {/* Participants */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-14 h-14 bg-gradient-to-br from-violet-400 via-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl border border-white/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
            <Crown className="h-6 w-6 text-white relative z-10" />
            <Sparkles className="h-3 w-3 text-yellow-300 absolute top-2 right-2 opacity-90" />
          </div>
          <span className="text-white text-xs mt-1.5 font-semibold">
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </motion.button>

        {/* Timer */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
        >
          <div className="w-14 h-14 bg-gradient-to-br from-orange-400 via-red-500 to-red-600 rounded-full flex items-center justify-center shadow-xl border border-white/20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
            <Timer className="h-6 w-6 text-white relative z-10" />
            <div className="absolute inset-0 rounded-full border border-white/30" />
          </div>
          <span className="text-white text-xs mt-1.5 font-semibold text-center leading-tight">
            {timeLeft(bounty.expiryDate, currentTime).split(':')[0]}d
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

        {/* Additional Info */}
        <div className="flex items-center gap-4 text-sm opacity-80">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>Expires {timeLeft(bounty.expiryDate, currentTime)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Trophy className="h-4 w-4" />
            <span>{bounty.brandName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}