import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Bookmark, Share2, Trophy, Users, Calendar, DollarSign, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Bounty } from "@shared/schema";

// Helper functions for video URL parsing
const getYouTubeVideoId = (url: string): string => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#&?]*).*/;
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
  const [activeTab, setActiveTab] = useState<'join' | 'studio' | 'leaderboard'>('join');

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
      scale: 0.95,
      y: 20 
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: {
        duration: 0.25,
        ease: [0, 0, 0.2, 1]
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.95,
      y: 20,
      transition: {
        duration: 0.2,
        ease: [0.4, 0, 1, 1]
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
      data-testid="fullscreen-overlay"
    >
      {/* Glass Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-2xl" />
      
      {/* Card */}
      <motion.div
        className="relative w-full max-w-6xl max-h-[95vh] backdrop-blur-2xl bg-surface/95 dark:bg-surface/95 rounded-2xl shadow-2xl overflow-hidden z-10 border-2 border-white/10"
        variants={cardVariants}
        onClick={(e) => e.stopPropagation()}
        data-testid={`fullscreen-bounty-${bounty.id}`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none rounded-2xl" />
        {/* Header */}
        <div className="relative sticky top-0 backdrop-blur-2xl bg-surface/90 border-b-2 border-white/10 p-5 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-10 w-10 rounded-full hover:bg-secondary"
              data-testid="button-close-fullscreen"
            >
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </Button>
            <span className="font-semibold text-foreground">Bounty Details</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full hover:bg-secondary"
              data-testid="button-bookmark"
            >
              <Bookmark className="h-5 w-5 text-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full hover:bg-secondary"
              data-testid="button-share-fullscreen"
            >
              <Share2 className="h-5 w-5 text-foreground" />
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="relative border-b-2 border-white/10 backdrop-blur-2xl bg-surface/70">
          <div className="flex">
            <button
              onClick={() => setActiveTab('join')}
              className={`flex-1 px-6 py-4 text-sm font-semibold border-b-2 transition-all duration-150 ${
                activeTab === 'join'
                  ? 'border-primary text-primary bg-primary-muted'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
              data-testid="tab-join-bounty"
            >
              Join Bounty
            </button>
            <button
              onClick={() => setActiveTab('studio')}
              className={`flex-1 px-6 py-4 text-sm font-semibold border-b-2 transition-all duration-150 ${
                activeTab === 'studio'
                  ? 'border-primary text-primary bg-primary-muted'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
              data-testid="tab-studio"
            >
              Studio
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`flex-1 px-6 py-4 text-sm font-semibold border-b-2 transition-all duration-150 ${
                activeTab === 'leaderboard'
                  ? 'border-primary text-primary bg-primary-muted'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
              data-testid="tab-leaderboard"
            >
              Leaderboard
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(95vh-140px)]">
          <div className="p-8">
            {activeTab === 'join' && (
              <div>
                {/* Video Section */}
                {bounty.videoUrl && (
                  <div className="aspect-video rounded-xl overflow-hidden mb-8 shadow-xl">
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
                      <div className="w-full h-full gradient-accent flex items-center justify-center">
                        <div className="text-center text-white">
                          <Play className="h-16 w-16 mx-auto mb-4" />
                          <p className="text-lg font-semibold">Bounty Instructions Video</p>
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
                <div className="flex items-start gap-5 mb-8">
                  <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                    {bounty.brandLogo ? (
                      <img src={bounty.brandLogo} alt={bounty.brandName} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <Trophy className="h-8 w-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-foreground mb-2 leading-tight" data-testid={`text-fullscreen-title-${bounty.id}`}>
                      {bounty.title}
                    </h1>
                    <p className="text-muted-foreground" data-testid={`text-fullscreen-brand-${bounty.id}`}>
                      {bounty.brandName} · <span className="tabular-nums">{bounty.pointsPerAction}</span> points per action
                    </p>
                  </div>
                </div>

                {/* Bounty Stats - Glass Cards */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="relative backdrop-blur-2xl bg-surface/70 rounded-lg p-5 text-center border-2 border-primary/30 shadow-lg">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-lg" />
                    <div className="relative flex items-center justify-center gap-2 text-primary mb-2">
                      <DollarSign className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">${bounty.prizePool}</span>
                    </div>
                    <p className="relative text-sm text-muted-foreground font-medium">Prize Pool</p>
                  </div>
                  <div className="relative backdrop-blur-2xl bg-surface/70 rounded-lg p-5 text-center border-2 border-accent/30 shadow-lg">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-lg" />
                    <div className="relative flex items-center justify-center gap-2 text-accent mb-2">
                      <Users className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">
                        {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
                      </span>
                    </div>
                    <p className="relative text-sm text-muted-foreground font-medium">Participants</p>
                  </div>
                  <div className="relative backdrop-blur-2xl bg-surface/70 rounded-lg p-5 text-center border-2 border-white/10 shadow-lg">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-lg" />
                    <div className="relative flex items-center justify-center gap-2 text-foreground mb-2">
                      <Calendar className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">{timeLeft(bounty.expiryDate).split(':')[0]}</span>
                    </div>
                    <p className="relative text-sm text-muted-foreground font-medium">Days Left</p>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-foreground mb-4">Bounty Description</h3>
                  <p className="text-foreground/80 leading-relaxed text-base" data-testid={`text-fullscreen-description-${bounty.id}`}>
                    {bounty.description}
                  </p>
                </div>

                {/* Action Button */}
                <div className="flex items-center justify-center gap-4 py-8 border-t border-border">
                  <Button
                    className="flex items-center gap-2 px-12 py-6 text-lg font-bold h-auto gradient-primary shadow-lg hover:shadow-xl transition-shadow"
                    data-testid={`button-join-bounty-${bounty.id}`}
                  >
                    <Trophy className="h-6 w-6" />
                    <span>Join Bounty</span>
                  </Button>
                </div>

                {/* How to Participate */}
                <div className="relative mt-8 backdrop-blur-2xl bg-surface/70 rounded-xl p-8 border-2 border-white/10 shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl pointer-events-none" />
                  <h3 className="relative text-xl font-bold text-foreground mb-6">How to Participate</h3>
                  <div className="relative space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        1
                      </div>
                      <p className="text-foreground/80 pt-1">Click "Join Bounty" to register for this challenge</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        2
                      </div>
                      <p className="text-foreground/80 pt-1">Complete the required actions as described in the bounty</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        3
                      </div>
                      <p className="text-foreground/80 pt-1">Earn <span className="tabular-nums">{bounty.pointsPerAction}</span> points for each completed action</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                        4
                      </div>
                      <p className="text-foreground/80 pt-1">Climb the leaderboard to win a share of the $<span className="tabular-nums">{bounty.prizePool}</span> prize pool</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'studio' && (
              <div>
                <div className="text-center py-16">
                  <div className="w-20 h-20 glass gradient-accent rounded-full flex items-center justify-center mx-auto mb-6 border border-primary/20 shadow-lg">
                    <Play className="h-10 w-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-3">Studio</h3>
                  <p className="text-muted-foreground">Studio content coming soon...</p>
                </div>
              </div>
            )}

            {activeTab === 'leaderboard' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-foreground">Leaderboard</h3>
                  <div className="text-sm text-muted-foreground font-medium">
                    <span className="tabular-nums">{bounty.currentParticipants}</span> participants
                  </div>
                </div>
                
                <div className="space-y-4">
                  {/* Top 3 with glass effects */}
                  <div className="glass rounded-lg p-5 border border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 to-transparent shadow-md">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 gradient-accent rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                          1
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">@topperformer</p>
                          <p className="text-sm text-muted-foreground"><span className="tabular-nums">150</span> actions completed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg tabular-nums">1,500 pts</p>
                        <p className="text-sm text-primary font-semibold">Leading</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="glass rounded-lg p-5 border border-border shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground font-bold text-lg">
                          2
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">@runner_up</p>
                          <p className="text-sm text-muted-foreground"><span className="tabular-nums">120</span> actions completed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg tabular-nums">1,200 pts</p>
                        <p className="text-sm text-muted-foreground tabular-nums">-300 pts</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="glass rounded-lg p-5 border border-border shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground font-bold text-lg">
                          3
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">@third_place</p>
                          <p className="text-sm text-muted-foreground"><span className="tabular-nums">95</span> actions completed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-foreground text-lg tabular-nums">950 pts</p>
                        <p className="text-sm text-muted-foreground tabular-nums">-550 pts</p>
                      </div>
                    </div>
                  </div>

                  {/* Others */}
                  <div className="pt-4">
                    <div className="space-y-3">
                      {[
                        { rank: 4, username: '@challenger', points: 720, actions: 72 },
                        { rank: 5, username: '@grinder', points: 680, actions: 68 },
                        { rank: 6, username: '@newbie', points: 450, actions: 45 }
                      ].map((participant) => (
                        <div key={participant.rank} className="flex items-center justify-between p-4 glass rounded-lg border border-border/50">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-muted-foreground font-semibold">
                              {participant.rank}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{participant.username}</p>
                              <p className="text-sm text-muted-foreground tabular-nums">{participant.actions} actions</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-foreground tabular-nums">{participant.points} pts</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
