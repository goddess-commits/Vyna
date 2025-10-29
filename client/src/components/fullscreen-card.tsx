import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { ArrowLeft, Bookmark, Share2, Trophy, Users, Calendar, DollarSign, Play, Sparkles, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { Bounty, LeaderboardEntry, Participant } from "@shared/schema";

type LeaderboardWithParticipant = LeaderboardEntry & { participant: Participant };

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
  const [activeTab, setActiveTab] = useState<'join' | 'leaderboard'>('join');
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState(""); // Preserve email for studio redirect
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Fetch leaderboard with participant details
  const { data: leaderboardData = [], isLoading: leaderboardLoading } = useQuery<LeaderboardWithParticipant[]>({
    queryKey: [`/api/bounties/${bounty.id}/leaderboard?includeParticipants=true`],
    refetchInterval: 10000, // Refresh every 10 seconds for real-time updates
  });

  // Join bounty mutation
  const joinMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/bounties/${bounty.id}/join`, { username, email });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/bounties/${bounty.id}/leaderboard?includeParticipants=true`] });
      queryClient.invalidateQueries({ queryKey: ["/api/bounties"] });
      setIsJoinModalOpen(false);
      setIsSuccessModalOpen(true);
      setSubmittedEmail(email); // Save email before clearing
      setUsername("");
      setEmail("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to join bounty",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleJoinClick = () => {
    setIsJoinModalOpen(true);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter your username and email",
        variant: "destructive",
      });
      return;
    }
    joinMutation.mutate();
  };

  const handleGoToStudio = () => {
    setLocation(`/studio?bountyId=${bounty.id}&participantEmail=${encodeURIComponent(submittedEmail)}`);
  };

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
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" />
      
      {/* Card */}
      <motion.div
        className="relative w-full max-w-6xl max-h-[95vh] backdrop-blur-2xl bg-slate-900/90 dark:bg-slate-900/90 rounded-3xl shadow-2xl overflow-hidden z-10 border-2 border-white/10"
        variants={cardVariants}
        onClick={(e) => e.stopPropagation()}
        data-testid={`fullscreen-bounty-${bounty.id}`}
      >
        {/* Frosted glass overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        {/* Header */}
        <div className="relative sticky top-0 glass bg-surface/80 border-b border-border p-5 flex items-center justify-between z-20">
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
        <div className="border-b border-border glass bg-surface/50">
          <div className="flex">
            <button
              onClick={() => setActiveTab('join')}
              className={`flex-1 px-6 py-4 text-sm font-semibold border-b-2 transition-all duration-150 ${
                activeTab === 'join'
                  ? 'border-primary text-primary bg-primary-muted'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
              data-testid="tab-details"
            >
              Details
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
                  <div className="glass rounded-lg p-5 text-center border border-primary/20 shadow-sm">
                    <div className="flex items-center justify-center gap-2 text-primary mb-2">
                      <DollarSign className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">${bounty.prizePool}</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">Prize Pool</p>
                  </div>
                  <div className="glass rounded-lg p-5 text-center border border-accent/20 shadow-sm">
                    <div className="flex items-center justify-center gap-2 text-accent mb-2">
                      <Users className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">
                        {bounty.currentParticipants}/{bounty.maxParticipants || '∞'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">Participants</p>
                  </div>
                  <div className="glass rounded-lg p-5 text-center border border-border shadow-sm">
                    <div className="flex items-center justify-center gap-2 text-foreground mb-2">
                      <Calendar className="h-5 w-5" />
                      <span className="font-bold text-xl tabular-nums">{timeLeft(bounty.expiryDate).split(':')[0]}</span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">Days Left</p>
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
                    onClick={handleJoinClick}
                    className="flex items-center gap-2 px-12 py-6 text-lg font-bold h-auto gradient-primary shadow-lg hover:shadow-xl transition-shadow"
                    data-testid={`button-join-bounty-${bounty.id}`}
                  >
                    <Trophy className="h-6 w-6" />
                    <span>Join Bounty</span>
                  </Button>
                </div>

                {/* How to Participate */}
                <div className="mt-8 glass rounded-xl p-8 border border-border shadow-md">
                  <h3 className="text-xl font-bold text-foreground mb-6">How to Participate</h3>
                  <div className="space-y-4">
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

            {activeTab === 'leaderboard' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-bold text-foreground">Leaderboard</h3>
                  <div className="text-sm text-muted-foreground font-medium">
                    <span className="tabular-nums">{leaderboardData.length}</span> {leaderboardData.length === 1 ? 'participant' : 'participants'}
                  </div>
                </div>
                
                {leaderboardLoading ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                    <p className="text-muted-foreground">Loading leaderboard...</p>
                  </div>
                ) : leaderboardData.length === 0 ? (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground text-lg">No participants yet. Be the first to join!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {leaderboardData.map((entry, index) => {
                      const rank = index + 1;
                      const isTopThree = rank <= 3;
                      const isFirst = rank === 1;
                      const leadingScore = leaderboardData[0]?.currentScore || 0;
                      const scoreDiff = leadingScore - entry.currentScore;
                      
                      return (
                        <div 
                          key={entry.id} 
                          className={`glass rounded-lg p-5 border shadow-md ${
                            isFirst 
                              ? 'border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 to-transparent' 
                              : 'border-border shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-md ${
                                isFirst 
                                  ? 'gradient-accent text-white' 
                                  : 'bg-muted text-muted-foreground'
                              }`}>
                                {rank}
                              </div>
                              <div>
                                <p className="font-semibold text-foreground">{entry.participant.username}</p>
                                <p className="text-sm text-muted-foreground">
                                  <span className="tabular-nums">{entry.actionsCompleted}</span> {entry.actionsCompleted === 1 ? 'action' : 'actions'} completed
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-foreground text-lg tabular-nums">{entry.currentScore} pts</p>
                              {isFirst ? (
                                <p className="text-sm text-primary font-semibold">Leading</p>
                              ) : scoreDiff > 0 ? (
                                <p className="text-sm text-muted-foreground tabular-nums">-{scoreDiff} pts</p>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Join Modal */}
        <Dialog open={isJoinModalOpen} onOpenChange={setIsJoinModalOpen}>
          <DialogContent className="sm:max-w-md glass border-2 border-white/10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Trophy className="h-6 w-6 text-primary" />
                Join Bounty
              </DialogTitle>
              <DialogDescription>
                Enter your details to participate in this bounty campaign
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleJoinSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  data-testid="input-join-username"
                  className="glass"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-join-email"
                  className="glass"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsJoinModalOpen(false)}
                  className="flex-1"
                  data-testid="button-cancel-join"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={joinMutation.isPending}
                  className="flex-1 gradient-primary"
                  data-testid="button-submit-join"
                >
                  {joinMutation.isPending ? "Joining..." : "Join Bounty"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Success Modal */}
        <Dialog open={isSuccessModalOpen} onOpenChange={setIsSuccessModalOpen}>
          <DialogContent className="sm:max-w-lg glass border-2 border-white/10">
            <DialogHeader>
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <DialogTitle className="text-2xl font-bold text-center">
                You're In!
              </DialogTitle>
              <DialogDescription className="text-center text-base">
                You've successfully joined the bounty. Ready to create your ad?
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-6">
              <div className="glass rounded-lg p-4 border border-primary/20">
                <h4 className="font-semibold text-foreground mb-2">{bounty.title}</h4>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    ${bounty.prizePool} pool
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="h-4 w-4" />
                    {bounty.pointsPerAction} pts/action
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3 pt-2">
                <Button
                  onClick={handleGoToStudio}
                  className="w-full gradient-primary flex items-center justify-center gap-2 py-6 text-lg font-bold"
                  data-testid="button-go-to-studio"
                >
                  <Sparkles className="h-5 w-5" />
                  Create Your Ad in Studio
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsSuccessModalOpen(false)}
                  className="w-full"
                  data-testid="button-later"
                >
                  I'll do it later
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </motion.div>
  );
}
