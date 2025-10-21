import { useState, useEffect, useRef, useMemo } from "react";
import { Compass, Zap, Sparkles, LayoutGrid, Layers3, Moon, Sun, Microscope, User, X, Trophy, TrendingUp, Eye, Play, Award, Crown, Star, DollarSign, Heart, Share2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBounties } from "@/hooks/use-bounties";
import { useStats, useTopCreators } from "@/hooks/use-stats";
import { useTheme } from "@/components/theme-provider";
import { Link } from "wouter";
import FeedCard from "@/components/feed-card";
import VerticalCard from "@/components/vertical-card";
import FullscreenCard from "@/components/fullscreen-card";
import AddCardModal from "@/components/add-card-modal";
import { motion, AnimatePresence } from "framer-motion";
import type { Bounty } from "@shared/schema";
import vynaLogo from "@assets/Vyna.live Logomark (Colourk) 1_1760739666692.png";

type ViewMode = 'landscape' | 'vertical';

// Helper function to format numbers into human-readable format
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
};

// Helper function to format currency
const formatCurrency = (amount: string): string => {
  const num = parseFloat(amount);
  if (isNaN(num) || num === 0) return '$0';
  
  if (num >= 1000000) {
    return '$' + (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return '$' + (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return '$' + num.toFixed(0);
};

export default function Home() {
  const [selectedBounty, setSelectedBounty] = useState<Bounty | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('landscape');
  const [currentVerticalIndex, setCurrentVerticalIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [typewriterText, setTypewriterText] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const { data: bounties, isLoading } = useBounties();
  const { data: stats } = useStats();
  const { data: topCreators = [] } = useTopCreators(3);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);


  const particleConfigs = useMemo(() => {
    if (typeof window === 'undefined') return [];
    
    const colors = [
      'bg-violet-400',
      'bg-cyan-400',
      'bg-pink-400',
      'bg-purple-400',
      'bg-blue-400'
    ];
    
    return [...Array(60)].map((_, i) => {
      const size = 1 + Math.random() * 3;
      const startX = Math.random() * window.innerWidth;
      const startY = Math.random() * window.innerHeight;
      const endX = startX + (Math.random() - 0.5) * 400;
      const endY = startY + (Math.random() - 0.5) * 400;
      const opacity = 0.2 + Math.random() * 0.6;
      const duration = 8 + Math.random() * 12;
      
      return {
        id: i,
        size,
        startX,
        startY,
        endX,
        endY,
        opacity,
        duration,
        color: colors[i % colors.length],
      };
    });
  }, []);

  useEffect(() => {
    const text = "Welcome to Vyna";
    let index = 0;
    let typeInterval: NodeJS.Timeout;
    let loopTimeout: NodeJS.Timeout;
    
    const typeWriter = () => {
      typeInterval = setInterval(() => {
        if (index <= text.length) {
          setTypewriterText(text.slice(0, index));
          index++;
        } else {
          clearInterval(typeInterval);
          // Wait 5 seconds, then reset and start again
          loopTimeout = setTimeout(() => {
            index = 0;
            setTypewriterText("");
            typeWriter();
          }, 5000);
        }
      }, 100);
    };

    typeWriter();

    return () => {
      clearInterval(typeInterval);
      clearTimeout(loopTimeout);
    };
  }, []);

  const handleExpandBounty = (bounty: Bounty) => {
    setSelectedBounty(bounty);
  };

  const handleCloseFullscreen = () => {
    setSelectedBounty(null);
  };

  const handleAddBounty = () => {
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleToggleViewMode = () => {
    setViewMode(viewMode === 'landscape' ? 'vertical' : 'landscape');
    setCurrentVerticalIndex(0);
  };

  const handleSwipeUp = () => {
    if (bounties && currentVerticalIndex < bounties.length - 1) {
      setCurrentVerticalIndex(currentVerticalIndex + 1);
    }
  };

  const handleSwipeDown = () => {
    if (currentVerticalIndex > 0) {
      setCurrentVerticalIndex(currentVerticalIndex - 1);
    }
  };

  return (
    <div className={`${viewMode === 'vertical' ? 'min-h-screen overflow-hidden' : ''} bg-background relative`}>
      {/* Animated Background Orbs - Biotech with Parallax */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" style={{ contain: 'layout style paint' }}>
        {!isMobile ? (
          <>
            <motion.div 
              className="animated-bg-orb w-[500px] h-[500px] top-[-10%] right-[-10%]"
              style={{ 
                background: 'hsl(258 90% 66%)',
                animationDelay: '0s',
                y: scrollY * 0.3
              }}
            />
            <motion.div 
              className="animated-bg-orb w-[400px] h-[400px] bottom-[-10%] left-[-10%]"
              style={{ 
                background: 'hsl(188 86% 53%)',
                animationDelay: '-8s',
                y: scrollY * 0.5
              }}
            />
            <motion.div 
              className="animated-bg-orb w-[350px] h-[350px] top-[40%] left-[40%]"
              style={{ 
                background: 'hsl(330 81% 60%)',
                animationDelay: '-16s',
                y: scrollY * 0.2
              }}
            />
          </>
        ) : (
          <>
            <div 
              className="animated-bg-orb w-[500px] h-[500px] top-[-10%] right-[-10%]"
              style={{ 
                background: 'hsl(258 90% 66%)',
                animationDelay: '0s'
              }}
            />
            <div 
              className="animated-bg-orb w-[400px] h-[400px] bottom-[-10%] left-[-10%]"
              style={{ 
                background: 'hsl(188 86% 53%)',
                animationDelay: '-8s'
              }}
            />
            <div 
              className="animated-bg-orb w-[350px] h-[350px] top-[40%] left-[40%]"
              style={{ 
                background: 'hsl(330 81% 60%)',
                animationDelay: '-16s'
              }}
            />
          </>
        )}
      </div>

      {/* Enhanced Floating Particles - Desktop Only */}
      {!isMobile && (
        <div className="fixed inset-0 pointer-events-none z-0">
          {particleConfigs.map((particle) => (
            <motion.div
              key={particle.id}
              className={`absolute ${particle.color} rounded-full blur-[0.5px]`}
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                opacity: particle.opacity,
              }}
              initial={{
                x: particle.startX,
                y: particle.startY,
              }}
              animate={{
                x: [particle.startX, particle.endX, particle.startX],
                y: [particle.startY, particle.endY, particle.startY],
                scale: [1, 1.5, 1],
                opacity: [particle.opacity, particle.opacity * 1.5, particle.opacity],
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: particle.id * 0.1,
              }}
            />
          ))}
        </div>
      )}

      {/* Navigation Header - Enhanced Glass Morphism */}
      <nav className="fixed top-0 left-0 right-0 backdrop-blur-xl bg-white/40 dark:bg-slate-900/15 border-b-2 border-slate-200/60 dark:border-white/20 shadow-2xl z-50">
        {/* Gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-white/10 to-purple-500/5 pointer-events-none" />
        
        <div className="relative max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="absolute inset-0 bg-violet-500/20 blur-lg rounded-full" />
                <img src={vynaLogo} alt="Vyna Logo" className="relative w-8 h-8" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Vyna
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <Button
              onClick={toggleTheme}
              variant="ghost"
              size="sm"
              className="gap-2 text-muted-foreground hover:text-foreground transition-all duration-200"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              data-testid="button-theme-toggle"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </Button>

            {/* View Mode Toggle */}
            <Button
              onClick={handleToggleViewMode}
              variant="ghost"
              size="sm"
              className={`gap-2 transition-all duration-200 ${
                viewMode === 'vertical' 
                  ? 'bg-primary/10 text-primary hover:bg-primary/20' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label={viewMode === 'landscape' ? 'Switch to Feed view' : 'Switch to Grid view'}
              aria-pressed={viewMode === 'vertical'}
              data-testid="button-view-toggle"
            >
              {viewMode === 'landscape' ? (
                <>
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Grid</span>
                </>
              ) : (
                <>
                  <Layers3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Feed</span>
                </>
              )}
            </Button>

            {/* User Dashboard Button */}
            <motion.button
              onClick={() => setIsDashboardOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative group"
              aria-label="Open creator dashboard"
              data-testid="button-open-dashboard"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center border-2 border-violet-400/50 group-hover:border-violet-400 transition-all shadow-lg shadow-violet-500/30">
                <User className="w-5 h-5 text-white" />
              </div>
              {/* Verified badge */}
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </div>
            </motion.button>
          </div>
        </div>
      </nav>

      {viewMode === 'vertical' ? (
        /* Vertical TikTok-style View */
        <div className="relative h-screen w-full overflow-hidden z-10 pt-16">
          {!isLoading && bounties && bounties.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentVerticalIndex}
                initial={{ y: isMobile ? 0 : window.innerHeight, opacity: isMobile ? 0 : 1 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: isMobile ? 0 : -window.innerHeight, opacity: isMobile ? 0 : 1 }}
                transition={{ 
                  duration: isMobile ? 0.2 : 0.4, 
                  ease: "easeInOut",
                  type: "tween"
                }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={0.1}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -50 && info.velocity.y < -500) {
                    handleSwipeUp();
                  } else if (info.offset.y > 50 && info.velocity.y > 500) {
                    handleSwipeDown();
                  }
                }}
                className="absolute inset-0"
              >
                <VerticalCard 
                  bounty={bounties[currentVerticalIndex]} 
                  onExpand={handleExpandBounty} 
                />
              </motion.div>
            </AnimatePresence>
          )}
          
          {/* Vertical Navigation Indicators */}
          {bounties && bounties.length > 1 && (
            <div className="fixed right-6 top-1/2 transform -translate-y-1/2 flex flex-col gap-2 z-40">
              {bounties.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentVerticalIndex(index)}
                  className={`w-1 h-8 rounded-full transition-all duration-300 ${ 
                    index === currentVerticalIndex 
                      ? 'bg-primary' 
                      : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Landscape Grid View */
        <main className="relative pt-24 pb-36 safe-area z-10">
          <div className="max-w-7xl mx-auto px-4">
            {/* Hero Section - Magazine Editorial Style */}
            <div className="mb-24 pt-12 max-w-6xl mx-auto text-center">
              {/* Eyebrow - Metadata Style */}
              <div className="flex items-center gap-3 mb-8 justify-center">
                <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {typewriterText}
                </span>
                <div className="h-px flex-1 bg-border max-w-[80px]" />
              </div>
              
              {/* Hero Headline - Modern Font, Centered */}
              <h1 className="font-sans text-4xl md:text-5xl lg:text-6xl font-bold mb-12 leading-tight text-foreground max-w-4xl mx-auto tracking-tight">
                Create high-converting ads with{' '}
                <span className="gradient-text">our studio</span>
              </h1>
              
              {/* CTAs - Centered Layout */}
              <div className="flex items-center gap-6 flex-wrap justify-center">
                <Button
                  size="lg"
                  className="px-10 py-7 text-base font-medium h-auto backdrop-blur-md bg-gradient-to-r from-violet-500/80 to-purple-600/80 border-2 border-white/20 text-white hover:shadow-2xl hover:shadow-violet-500/60 transition-all duration-300 hover:scale-105"
                  data-testid="button-explore-bounties"
                >
                  Explore Bounties
                  <Sparkles className="w-5 h-5 ml-3" />
                </Button>
                <Button
                  onClick={handleAddBounty}
                  size="lg"
                  variant="outline"
                  className="px-10 py-7 text-base font-medium h-auto backdrop-blur-lg bg-white/30 dark:bg-slate-900/10 border-2 border-slate-200/60 dark:border-white/30 hover:border-violet-400/60 hover:bg-white/40 dark:hover:bg-slate-900/20 transition-all duration-300 shadow-lg"
                  data-testid="button-create-bounty-hero"
                >
                  Create Campaign
                </Button>
              </div>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
              {[
                { 
                  icon: Trophy, 
                  label: "Total Rewards", 
                  value: stats ? formatCurrency(stats.totalRewards) : "$0", 
                  color: "violet" 
                },
                { 
                  icon: User, 
                  label: "Active Creators", 
                  value: stats ? formatNumber(stats.activeCreators) : "0", 
                  color: "cyan" 
                },
                { 
                  icon: TrendingUp, 
                  label: "Campaigns", 
                  value: stats ? stats.totalCampaigns.toString() : "0", 
                  color: "pink" 
                },
                { 
                  icon: Eye, 
                  label: "Total Views", 
                  value: stats ? formatNumber(stats.totalViews) : "0", 
                  color: "purple" 
                },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="group relative overflow-hidden"
                  data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div className="relative p-6 rounded-2xl backdrop-blur-xl bg-white/30 dark:bg-slate-900/10 border-2 border-slate-200/60 dark:border-white/20 group-hover:border-violet-400/70 transition-all duration-300 shadow-2xl group-hover:shadow-violet-500/40 overflow-hidden">
                    {/* Frosted glass overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/40 dark:from-white/5 via-transparent to-transparent rounded-2xl pointer-events-none" />
                    <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/20 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500 pointer-events-none`} />
                    
                    <div className="relative">
                      <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 mb-3 shadow-lg shadow-${stat.color}-500/30`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-1 font-medium">{stat.label}</div>
                      <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Active Bounties */}
            <div className="flex items-center justify-between mb-12 mt-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold mb-3">
                  <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                    Active Bounties
                  </span>
                </h2>
                <p className="text-muted-foreground">High-value campaigns waiting for creators</p>
              </div>
              <button 
                className="hidden md:flex items-center gap-2 px-6 py-3 backdrop-blur-md bg-gradient-to-r from-violet-500/80 to-purple-600/80 border-2 border-white/20 rounded-full font-semibold text-white hover:shadow-xl hover:shadow-violet-500/60 transition-all duration-300 hover:scale-105"
                data-testid="button-view-all-bounties"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bounties?.map((bounty, index) => (
                <div
                  key={bounty.id}
                  className="group relative cursor-pointer"
                  onClick={() => handleExpandBounty(bounty)}
                  data-testid={`bounty-card-${bounty.id}`}
                >
                  <div className="relative h-full rounded-2xl backdrop-blur-xl bg-white/40 dark:bg-slate-900/15 border-2 border-slate-200/60 dark:border-white/20 group-hover:border-violet-400/80 transition-all duration-300 overflow-hidden shadow-2xl group-hover:shadow-violet-500/60">
                    
                    {/* Frosted glass shine */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/50 dark:from-white/5 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Image Header */}
                    <div className="relative h-48 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 opacity-90" />
                      <div className="absolute inset-0 backdrop-blur-sm bg-black/10" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Play className="w-16 h-16 text-white/90 drop-shadow-lg" />
                      </div>
                      
                      {/* Category Badge */}
                      <div className="absolute top-4 left-4">
                        <div className="px-3 py-1.5 rounded-full backdrop-blur-md bg-white/60 dark:bg-black/40 border-2 border-slate-200/50 dark:border-white/30 text-xs font-semibold text-foreground dark:text-white shadow-xl">
                          UGC Campaign
                        </div>
                      </div>

                      {/* Engagement Score */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full backdrop-blur-md bg-white/60 dark:bg-black/40 border-2 border-emerald-400/50 text-xs font-bold text-emerald-500 dark:text-emerald-400 shadow-xl shadow-emerald-500/30">
                          <Zap className="w-3 h-3" />
                          94%
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 relative">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-violet-400">{bounty.brandName}</h3>
                        <div className="flex items-center gap-1 text-yellow-400">
                          <Award className="w-4 h-4" />
                          <span className="text-sm font-bold">${bounty.prizePool}</span>
                        </div>
                      </div>

                      <h4 className="text-xl font-bold text-foreground mb-2 group-hover:text-violet-400 transition-colors">
                        {bounty.title}
                      </h4>

                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {bounty.description}
                      </p>

                      {/* Stats Row */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="text-center p-2 rounded-lg backdrop-blur-lg bg-white/30 dark:bg-slate-800/10 border border-slate-200/50 dark:border-white/20">
                          <div className="text-xs text-muted-foreground">Creators</div>
                          <div className="text-sm font-bold text-foreground">{bounty.currentParticipants || 0}</div>
                        </div>
                        <div className="text-center p-2 rounded-lg backdrop-blur-lg bg-white/30 dark:bg-slate-800/10 border border-slate-200/50 dark:border-white/20">
                          <div className="text-xs text-muted-foreground">Max</div>
                          <div className="text-sm font-bold text-foreground">{bounty.maxParticipants || '∞'}</div>
                        </div>
                        <div className="text-center p-2 rounded-lg backdrop-blur-lg bg-white/30 dark:bg-slate-800/10 border border-slate-200/50 dark:border-white/20">
                          <div className="text-xs text-muted-foreground">Views</div>
                          <div className="text-sm font-bold text-foreground">{formatNumber(bounty.views || 0)}</div>
                        </div>
                      </div>

                      {/* CTA */}
                      <button 
                        className="w-full py-3 rounded-xl backdrop-blur-md bg-gradient-to-r from-violet-500/80 to-purple-600/80 border-2 border-white/20 font-semibold text-white hover:shadow-xl hover:shadow-violet-500/60 transition-all duration-300 hover:scale-105"
                        data-testid={`button-start-bounty-${bounty.id}`}
                      >
                        Start Bounty
                      </button>
                    </div>

                    {/* Animated Border */}
                    <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600 w-0 group-hover:w-full transition-all duration-300" />
                  </div>
                </div>
              ))}
            </div>

            {/* Top Creators Leaderboard */}
            <div className="mt-24 mb-16 text-center">
              <h2 className="text-4xl md:text-5xl font-bold mb-3">
                <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                  Top Creators
                </span>
              </h2>
              <p className="text-muted-foreground mb-12">Platform's highest earners</p>

              {topCreators.length === 0 ? (
                <div className="max-w-4xl mx-auto p-12 rounded-2xl backdrop-blur-xl bg-white/20 dark:bg-slate-900/10 border-2 border-slate-200/40 dark:border-white/10">
                  <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground text-lg">No creators yet. Be the first to join a bounty!</p>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto space-y-4">
                  {topCreators.map((creator, index) => {
                    const rank = index + 1;
                    return (
                      <div
                        key={creator.participantId}
                        className="group relative"
                        data-testid={`creator-rank-${rank}`}
                      >
                        <div className="relative p-6 rounded-2xl backdrop-blur-xl bg-white/30 dark:bg-slate-900/10 border-2 border-slate-200/60 dark:border-white/20 group-hover:border-violet-400/80 transition-all duration-300 shadow-2xl group-hover:shadow-violet-500/50">
                          {/* Frosted glass overlay */}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/40 dark:from-white/5 via-transparent to-transparent rounded-2xl pointer-events-none" />
                          
                          {/* Rank Badge */}
                          <div className="absolute -left-3 top-1/2 -translate-y-1/2 z-10">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-xl ${
                              rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-yellow-500/50' :
                              rank === 2 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-slate-400/50' :
                              'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-500/50'
                            }`}>
                              {rank === 1 ? <Crown className="w-6 h-6" /> : rank}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pl-8">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                                {creator.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-foreground group-hover:text-violet-400 transition-colors">
                                  {creator.username}
                                </h3>
                                <p className="text-sm text-muted-foreground">{creator.bountiesCompleted} {creator.bountiesCompleted === 1 ? 'bounty' : 'bounties'} completed</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-6">
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">Earnings</div>
                                <div className="text-xl font-bold text-emerald-400 dark:text-emerald-400">{formatCurrency(creator.totalEarnings)}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">Score</div>
                                <div className="text-xl font-bold text-violet-400 dark:text-violet-400">{formatNumber(creator.totalScore)}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CTA Section */}
            <div className="mt-32 mb-16 max-w-4xl mx-auto text-center">
              <div className="relative p-16 rounded-3xl backdrop-blur-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 border-2 border-border/50 dark:border-white/10 shadow-2xl shadow-violet-500/20">
                {/* Multi-layer glass effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 dark:from-white/10 via-transparent to-transparent rounded-3xl" />
                <div className="absolute inset-0 bg-gradient-to-tl from-violet-500/10 via-transparent to-pink-500/10 rounded-3xl" />
                
                <div className="relative">
                  <h2 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
                    Ready to Launch
                    <br />
                    <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                      Your Campaign?
                    </span>
                  </h2>
                  <p className="text-xl text-foreground/80 dark:text-slate-300 mb-10 max-w-2xl mx-auto">
                    Join thousands of brands and creators transforming UGC advertising
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={handleAddBounty}
                      className="px-10 py-5 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full text-lg font-semibold hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
                      data-testid="button-start-campaign"
                    >
                      Start Campaign
                    </button>
                    <button 
                      className="px-10 py-5 border border-violet-500/30 rounded-full text-lg font-semibold hover:bg-violet-500/10 transition-all duration-300"
                      data-testid="button-browse-bounties"
                    >
                      Browse Bounties
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* Fullscreen Bounty */}
      <AnimatePresence>
        {selectedBounty && (
          <FullscreenCard bounty={selectedBounty} onClose={handleCloseFullscreen} />
        )}
      </AnimatePresence>

      {/* Bottom Navigation - Mobile Only */}
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-border z-50 md:hidden">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-center">
          <Button
            onClick={handleAddBounty}
            size="icon"
            className="w-16 h-16 rounded-full gradient-glass text-white hover:scale-105 transition-all duration-200"
            data-testid="button-add-bounty"
          >
            <Sparkles className="h-6 w-6" />
          </Button>
        </div>
      </nav>

      {/* Add Bounty Modal */}
      <AnimatePresence>
        {isAddModalOpen && <AddCardModal onClose={handleCloseAddModal} />}
      </AnimatePresence>

      {/* Creator Dashboard Modal */}
      <Dialog open={isDashboardOpen} onOpenChange={setIsDashboardOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto backdrop-blur-2xl bg-background/95 dark:bg-slate-950/95 border-2 border-white/10" data-testid="dialog-creator-dashboard">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Creator Dashboard
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Profile & Theme */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Profile Card */}
              <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/70 dark:bg-slate-900/70 border-2 border-white/10 shadow-lg" data-testid="card-profile">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                <div className="relative flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center border-2 border-violet-400/50">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Creator Pro</h3>
                    <p className="text-sm text-slate-400">creator@vyna.live</p>
                  </div>
                </div>
              </div>

              {/* Leaderboard Rank */}
              <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-gradient-to-br from-yellow-500/15 to-orange-500/15 border-2 border-yellow-400/30 shadow-lg" data-testid="card-leaderboard-rank">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl" />
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-300 mb-1">Leaderboard Rank</p>
                    <p className="text-3xl font-bold text-yellow-400">#12</p>
                  </div>
                  <div className="p-3 rounded-xl bg-yellow-500/20">
                    <Crown className="w-8 h-8 text-yellow-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Views", value: "2.4M", icon: Eye, color: "violet" },
                { label: "Engagement", value: "94%", icon: TrendingUp, color: "cyan" },
                { label: "Bounties Won", value: "3", icon: Trophy, color: "emerald" },
                { label: "Total Earnings", value: "$8.5K", icon: Award, color: "pink" }
              ].map((metric, index) => (
                <div
                  key={index}
                  className="relative p-4 rounded-xl backdrop-blur-2xl bg-slate-900/70 dark:bg-slate-900/70 border-2 border-white/10 shadow-lg"
                  data-testid={`metric-${metric.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl" />
                  <div className="relative">
                    <metric.icon className={`w-5 h-5 text-${metric.color}-400 mb-2`} />
                    <p className="text-xs text-slate-400 mb-1">{metric.label}</p>
                    <p className="text-lg font-bold text-white">{metric.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bounties Submitted */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Play className="w-5 h-5 text-violet-400" />
                Recent Submissions
              </h3>
              <div className="space-y-3">
                {[
                  { brand: "TechFlow", status: "pending", time: "2 hours ago", gradient: "from-violet-500 to-purple-600" },
                  { brand: "FitLife", status: "reviewing", time: "1 day ago", gradient: "from-cyan-500 to-blue-600" },
                  { brand: "GlowUp", status: "pending", time: "3 days ago", gradient: "from-pink-500 to-rose-600" },
                ].map((bounty, index) => (
                  <div
                    key={index}
                    className="relative p-4 rounded-xl backdrop-blur-2xl bg-slate-900/70 dark:bg-slate-900/70 border-2 border-white/10 hover:border-violet-400/50 transition-all shadow-lg"
                    data-testid={`submitted-bounty-${index}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl" />
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${bounty.gradient} flex items-center justify-center`}>
                          <Play className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{bounty.brand}</h4>
                          <p className="text-xs text-slate-400">{bounty.time}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-semibold">
                        {bounty.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bounties Won */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-emerald-400" />
                Winning Campaigns
              </h3>
              <div className="space-y-3">
                {[
                  { brand: "StyleHub", earnings: "$2,800", views: "1.2M", gradient: "from-purple-500 to-pink-600" },
                  { brand: "TechGear", earnings: "$3,500", views: "890K", gradient: "from-blue-500 to-cyan-600" },
                  { brand: "EcoLiving", earnings: "$2,200", views: "750K", gradient: "from-emerald-500 to-teal-600" },
                ].map((bounty, index) => (
                  <div
                    key={index}
                    className="relative p-4 rounded-xl backdrop-blur-2xl bg-slate-900/70 dark:bg-slate-900/70 border-2 border-white/10 hover:border-emerald-400/50 transition-all shadow-lg"
                    data-testid={`won-bounty-${index}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl" />
                    <div className="relative flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${bounty.gradient} flex items-center justify-center`}>
                          <Award className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{bounty.brand}</h4>
                          <p className="text-xs text-slate-400">{bounty.views} views</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-400">{bounty.earnings}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Earnings Summary */}
              <div className="relative mt-4 p-4 rounded-xl backdrop-blur-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border-2 border-emerald-400/30 shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-xl" />
                <div className="relative flex items-center justify-between">
                  <span className="text-slate-200 font-semibold">Total Earnings</span>
                  <span className="text-2xl font-bold text-emerald-400">$8,500</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
