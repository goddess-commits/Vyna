import { useState, useEffect, useMemo } from "react";
import { Clock, Users, DollarSign, Trophy, Play, Coins, Timer } from "lucide-react";
import { motion } from "framer-motion";
import type { Bounty } from "@shared/schema";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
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

  // Memoize time calculations to prevent unnecessary recalculations
  const timeRemaining = useMemo(() => {
    return timeLeft(bounty.expiryDate, currentTime);
  }, [bounty.expiryDate, currentTime]);

  const daysLeft = useMemo(() => {
    return timeRemaining.split(':')[0];
  }, [timeRemaining]);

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
                    // Autoplay failed
                  });
                }}
              />
            )}
          </div>
        ) : (
          <div className="w-full h-full gradient-accent flex items-center justify-center">
            <motion.div 
              className="text-center text-white"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.25 }}
            >
              <Play className="h-20 w-20 mx-auto mb-4" />
              <p className="text-xl font-bold">Video Preview</p>
              <p className="text-sm opacity-80 mt-2">Tap to view details</p>
            </motion.div>
          </div>
        )}
      </div>

      {/* Glass Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/60 pointer-events-none" />

      {/* Top Left - Timer Badge */}
      <div className="absolute top-8 left-6 backdrop-blur-xl bg-black/50 dark:bg-black/50 text-white px-4 py-2.5 rounded-full flex items-center gap-2 shadow-xl border-2 border-white/10">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-semibold tabular-nums">{timeRemaining}</span>
      </div>

      {/* Top Right - Brand Badge */}
      <div className="absolute top-8 right-6 backdrop-blur-xl bg-black/50 dark:bg-black/50 text-white px-4 py-2.5 rounded-full flex items-center gap-2 shadow-xl border-2 border-white/10">
        <span className="text-sm font-semibold">{bounty.brandName}</span>
        <div className="w-6 h-6 gradient-primary rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
          {bounty.brandLogo ? (
            <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
          ) : (
            <Trophy className="h-3 w-3 text-white" />
          )}
        </div>
      </div>

      {/* Right Side Actions - Glass Buttons */}
      <div className="absolute right-6 bottom-32 flex flex-col items-center gap-5">
        {/* Start Button */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.15 }}
          onClick={handleExpand}
        >
          <div className="relative w-16 h-16 backdrop-blur-xl bg-primary/70 rounded-full flex items-center justify-center shadow-xl border-2 border-primary/60 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />
            <Play className="h-8 w-8 text-white relative z-10 ml-0.5" />
          </div>
          <span className="text-white text-xs mt-2 font-bold tracking-wide backdrop-blur-xl bg-black/60 px-3 py-1 rounded-full border border-white/20">START</span>
        </motion.button>

        {/* Prize Pool */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.15 }}
        >
          <div className="w-14 h-14 backdrop-blur-xl bg-black/50 dark:bg-black/50 rounded-full flex items-center justify-center shadow-xl border-2 border-primary/40">
            <Coins className="h-6 w-6 text-primary" />
          </div>
          <span className="text-white text-xs mt-2 font-bold tabular-nums">${bounty.prizePool}</span>
        </motion.button>

        {/* Participants */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.15 }}
        >
          <div className="w-14 h-14 backdrop-blur-xl bg-black/50 dark:bg-black/50 rounded-full flex items-center justify-center shadow-xl border-2 border-accent/40">
            <Users className="h-6 w-6 text-accent" />
          </div>
          <span className="text-white text-xs mt-2 font-bold tabular-nums">
            {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
          </span>
        </motion.button>

        {/* Time Remaining */}
        <motion.button
          className="flex flex-col items-center group"
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.15 }}
        >
          <div className="w-14 h-14 backdrop-blur-xl bg-black/50 dark:bg-black/50 rounded-full flex items-center justify-center shadow-xl border-2 border-white/20">
            <Timer className="h-6 w-6 text-white" />
          </div>
          <span className="text-white text-xs mt-2 font-bold text-center leading-tight tabular-nums">
            {daysLeft}d
          </span>
        </motion.button>
      </div>

      {/* Bottom Content - Glass Overlay */}
      <div className="absolute bottom-8 left-6 right-24">
        <div className="relative backdrop-blur-2xl bg-black/70 dark:bg-black/70 rounded-xl p-6 border-2 border-white/10 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl pointer-events-none" />
          {/* Title */}
          <h2 className="relative text-2xl font-bold text-white mb-3 leading-tight" data-testid={`vertical-title-${bounty.id}`}>
            {bounty.title}
          </h2>
          
          {/* Description */}
          <p className="relative text-white/90 text-sm mb-4 leading-relaxed line-clamp-2" data-testid={`vertical-description-${bounty.id}`}>
            {bounty.description}
          </p>

          {/* Info Pills */}
          <div className="relative flex items-center gap-3">
            <div className="backdrop-blur-xl bg-primary/20 border-2 border-primary/40 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
              <DollarSign className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-bold text-white tabular-nums">${bounty.prizePool}</span>
            </div>
            <div className="backdrop-blur-xl bg-white/15 border-2 border-white/30 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
              <Clock className="h-3.5 w-3.5 text-white" />
              <span className="text-xs font-semibold text-white tabular-nums">
                {daysLeft}d left
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
