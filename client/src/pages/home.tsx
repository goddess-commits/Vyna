import { useState, useEffect } from "react";
import { Compass, Zap, Sparkles, LayoutGrid, Layers3, Moon, Sun, Microscope, User, X, Trophy, TrendingUp, Eye, Play, Award, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBounties } from "@/hooks/use-bounties";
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
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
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
      {/* Animated Background Orbs - Biotech */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" style={{ contain: 'layout style paint' }}>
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
      </div>

      {/* Floating Particles - Desktop Only */}
      {!isMobile && (
        <div className="fixed inset-0 pointer-events-none z-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-violet-400 rounded-full"
              initial={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
              }}
              animate={{
                x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
              }}
              transition={{
                duration: 15 + Math.random() * 15,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </div>
      )}

      {/* Interactive Cursor Glow - Desktop Only */}
      {!isMobile && (
        <motion.div
          className="fixed w-96 h-96 rounded-full pointer-events-none mix-blend-screen z-0"
          style={{
            background: "radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)",
            left: mousePosition.x - 192,
            top: mousePosition.y - 192,
          }}
        />
      )}

      {/* Navigation Header - Enhanced Glass Morphism */}
      <nav className="fixed top-0 left-0 right-0 backdrop-blur-2xl bg-background/90 dark:bg-background/90 border-b-2 border-white/10 dark:border-white/10 shadow-xl z-50">
        {/* Gradient overlay for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-transparent to-purple-500/5 pointer-events-none" />
        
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

            {/* Create Bounty Button - Desktop */}
            <Button
              onClick={handleAddBounty}
              size="sm"
              className="hidden md:flex gradient-glass text-white px-4 gap-2"
              data-testid="button-create-bounty-nav"
            >
              <Sparkles className="h-4 w-4" />
              Create Bounty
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
            <motion.div 
              initial={isMobile ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.15 : 0.35 }}
              className="mb-24 pt-12 max-w-6xl"
            >
              {/* Eyebrow - Metadata Style */}
              <div className="flex items-center gap-3 mb-8">
                <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {typewriterText}
                </span>
                <div className="h-px flex-1 bg-border max-w-[80px]" />
              </div>
              
              {/* Hero Headline - Display Font, Left-Aligned */}
              <h1 className="font-display text-6xl md:text-7xl lg:text-8xl font-semibold mb-8 leading-[1.1] text-foreground max-w-4xl">
                Craft high-converting ads with{' '}
                <span className="italic gradient-text">authentic creator content</span>
              </h1>
              
              {/* Subheadline - Refined Typography */}
              <p className="text-xl md:text-2xl text-foreground/70 max-w-2xl mb-12 leading-relaxed">
                Launch UGC bounty campaigns that transform creators into your brand's most powerful advocates
              </p>
              
              {/* CTAs - Asymmetric Layout */}
              <div className="flex items-center gap-6 flex-wrap">
                <Button
                  size="lg"
                  className="gradient-glass text-white px-10 py-7 text-base font-medium h-auto"
                  data-testid="button-explore-bounties"
                >
                  Explore Bounties
                  <Sparkles className="w-5 h-5 ml-3" />
                </Button>
                <Button
                  onClick={handleAddBounty}
                  size="lg"
                  variant="outline"
                  className="px-10 py-7 text-base font-medium h-auto border-2 border-foreground/20 hover:border-foreground/40 hover:bg-foreground/5 transition-all duration-300"
                  data-testid="button-create-bounty-hero"
                >
                  Create Campaign
                </Button>
              </div>
            </motion.div>

            {/* Stats Dashboard */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8, delay: isMobile ? 0 : 0.4 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16"
            >
              {[
                { icon: Trophy, label: "Total Rewards", value: "$2.4M", change: "+24%", color: "violet" },
                { icon: User, label: "Active Creators", value: "12.5K", change: "+18%", color: "cyan" },
                { icon: TrendingUp, label: "Campaigns", value: "847", change: "+32%", color: "pink" },
                { icon: Eye, label: "Total Views", value: "124M", change: "+45%", color: "purple" },
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: isMobile ? 0.15 : 0.5, delay: isMobile ? 0 : 0.5 + index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="group relative"
                  data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/60 dark:bg-slate-900/60 border-2 border-white/10 hover:border-violet-400/50 transition-all duration-300 shadow-xl">
                    {/* Frosted glass overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                    <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/15 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500`} />
                    
                    <div className="relative">
                      <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 mb-3 shadow-lg shadow-${stat.color}-500/30`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="text-sm text-slate-300 dark:text-slate-300 mb-1 font-medium">{stat.label}</div>
                      <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                      <div className="text-xs text-emerald-400 font-mono font-semibold">{stat.change}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Feed Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="glass rounded-xl overflow-hidden animate-pulse"
                  >
                    <div className="p-3 pt-3">
                      <div className="aspect-video bg-muted rounded-lg relative">
                        <div className="absolute top-2 left-2 w-16 h-4 bg-muted-foreground/20 rounded" />
                        <div className="absolute top-2 right-2 w-20 h-4 bg-muted-foreground/20 rounded" />
                        <div className="absolute bottom-2 left-2 w-12 h-4 bg-muted-foreground/20 rounded" />
                        <div className="absolute bottom-2 right-2 w-20 h-6 bg-muted-foreground/20 rounded" />
                        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-6 bg-muted-foreground/20 rounded-full" />
                      </div>
                    </div>
                    <div className="p-4 pt-3 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-full" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8"
                data-testid="feed-grid"
              >
                <AnimatePresence>
                  {bounties?.map((bounty, index) => (
                    <motion.div
                      key={bounty.id}
                      initial={isMobile ? { opacity: 0 } : { opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: isMobile ? 0 : -20 }}
                      transition={{
                        duration: isMobile ? 0.2 : 0.5,
                        delay: isMobile ? 0 : index * 0.05,
                        ease: [0.25, 0.46, 0.45, 0.94],
                        type: "tween"
                      }}
                    >
                      <FeedCard bounty={bounty} onExpand={handleExpandBounty} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Creator Leaderboard Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8, delay: isMobile ? 0 : 0.6 }}
              className="mt-24 mb-16"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                    Top Creators
                  </h2>
                  <p className="text-muted-foreground">The highest-earning creators this month</p>
                </div>
                <Button
                  variant="outline"
                  className="border-2 border-violet-400/30 hover:border-violet-400/60 transition-all"
                  data-testid="button-view-all-leaderboard"
                >
                  View All
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { rank: 1, name: "Sarah Chen", handle: "@sarahcreates", earnings: "$12,450", views: "3.2M", avatar: "SC", gradient: "from-yellow-500 to-orange-600", border: "border-yellow-400/50", rankBg: "bg-yellow-500/20" },
                  { rank: 2, name: "Marcus Thompson", handle: "@marcusvisuals", earnings: "$9,880", views: "2.8M", avatar: "MT", gradient: "from-slate-400 to-slate-600", border: "border-slate-400/50", rankBg: "bg-slate-500/20" },
                  { rank: 3, name: "Elena Rodriguez", handle: "@elenafilms", earnings: "$8,750", views: "2.4M", avatar: "ER", gradient: "from-amber-600 to-amber-800", border: "border-amber-600/50", rankBg: "bg-amber-600/20" },
                  { rank: 4, name: "James Park", handle: "@jamesproductions", earnings: "$7,320", views: "2.1M", avatar: "JP", gradient: "from-violet-500 to-purple-600", border: "border-white/10", rankBg: "bg-slate-700/40" },
                  { rank: 5, name: "Olivia Martinez", handle: "@oliviacontent", earnings: "$6,890", views: "1.9M", avatar: "OM", gradient: "from-cyan-500 to-blue-600", border: "border-white/10", rankBg: "bg-slate-700/40" },
                  { rank: 6, name: "David Kim", handle: "@davidcreative", earnings: "$6,240", views: "1.7M", avatar: "DK", gradient: "from-pink-500 to-rose-600", border: "border-white/10", rankBg: "bg-slate-700/40" },
                ].map((creator, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: isMobile ? 0.15 : 0.5, delay: isMobile ? 0 : 0.7 + index * 0.05 }}
                    whileHover={{ y: -4 }}
                    className="group"
                    data-testid={`leaderboard-creator-${index}`}
                  >
                    <div className={`relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/60 dark:bg-slate-900/60 border-2 ${creator.border} hover:border-violet-400/50 transition-all duration-300 shadow-xl`}>
                      {/* Frosted glass overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                      
                      <div className="relative flex items-center gap-4">
                        {/* Rank Badge */}
                        <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${creator.rankBg} flex items-center justify-center font-bold text-white text-lg`}>
                          {creator.rank === 1 && <Crown className="w-5 h-5 text-yellow-400" />}
                          {creator.rank === 2 && <Trophy className="w-5 h-5 text-slate-300" />}
                          {creator.rank === 3 && <Award className="w-5 h-5 text-amber-600" />}
                          {creator.rank > 3 && `#${creator.rank}`}
                        </div>

                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-br ${creator.gradient} flex items-center justify-center border-2 ${creator.border} shadow-lg`}>
                          <span className="font-bold text-white text-lg">{creator.avatar}</span>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-white truncate">{creator.name}</h3>
                          <p className="text-sm text-slate-400 truncate">{creator.handle}</p>
                        </div>

                        {/* Stats */}
                        <div className="text-right">
                          <div className="text-lg font-bold text-emerald-400">{creator.earnings}</div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 justify-end">
                            <Eye className="w-3 h-3" />
                            {creator.views}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Premium CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8, delay: isMobile ? 0 : 0.9 }}
              className="relative mt-24 mb-16 overflow-hidden rounded-3xl"
              data-testid="section-premium-cta"
            >
              {/* Multi-layer glass morphism */}
              <div className="absolute inset-0 bg-gradient-to-br from-violet-600/30 via-purple-600/20 to-pink-600/30 backdrop-blur-2xl" />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent" />
              
              {/* Animated gradient orbs for depth */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-violet-500/30 to-transparent rounded-full blur-3xl animate-pulse-slow" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
              
              <div className="relative border-2 border-white/10 rounded-3xl p-12 md:p-16">
                <div className="max-w-3xl mx-auto text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/20 border border-violet-400/30 mb-6">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-semibold text-violet-300">Limited Time Offer</span>
                  </div>
                  
                  <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text text-transparent">
                    Supercharge Your Brand with AI-Powered UGC
                  </h2>
                  
                  <p className="text-xl text-slate-300 mb-8 leading-relaxed">
                    Join 12,500+ creators and brands generating authentic content that converts. Get started with your first bounty campaign today.
                  </p>
                  
                  <div className="flex items-center gap-4 justify-center flex-wrap">
                    <Button
                      onClick={handleAddBounty}
                      size="lg"
                      className="gradient-glass text-white px-10 py-7 text-lg font-medium h-auto shadow-2xl shadow-violet-500/50 hover:shadow-violet-500/70 transition-all"
                      data-testid="button-create-campaign-cta"
                    >
                      Create Campaign
                      <Sparkles className="w-5 h-5 ml-3" />
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="px-10 py-7 text-lg font-medium h-auto border-2 border-white/30 hover:border-white/60 hover:bg-white/10 text-white transition-all"
                      data-testid="button-learn-more-cta"
                    >
                      Learn More
                    </Button>
                  </div>

                  {/* Social Proof */}
                  <div className="mt-12 flex items-center justify-center gap-8 flex-wrap text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span>4.9/5 Rating</span>
                    </div>
                    <div className="h-4 w-px bg-white/20" />
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-emerald-400" />
                      <span>847 Active Campaigns</span>
                    </div>
                    <div className="h-4 w-px bg-white/20" />
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-cyan-400" />
                      <span>$2.4M Earned</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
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
