import { useState, useEffect, useRef, useMemo } from "react";
import { Compass, Zap, Sparkles, LayoutGrid, Layers3, Moon, Sun, Microscope, User, X, Trophy, TrendingUp, Eye, Play, Award, Crown, Star, DollarSign, Heart, Share2, ChevronRight } from "lucide-react";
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
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const [scrollY, setScrollY] = useState(0);
  const [hoveredStatIndex, setHoveredStatIndex] = useState<number | null>(null);
  const [hoveredBountyIndex, setHoveredBountyIndex] = useState<number | null>(null);
  const [expandedBountyIndex, setExpandedBountyIndex] = useState<number | null>(null);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; color: string; vx: number; vy: number }>>([]);
  const { data: bounties, isLoading } = useBounties();
  const { theme, toggleTheme } = useTheme();
  const rippleIdRef = useRef(0);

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
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    
    const handleClick = (e: MouseEvent) => {
      const newRipple = { x: e.clientX, y: e.clientY, id: rippleIdRef.current++ };
      setRipples(prev => [...prev, newRipple]);
      
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 1500);
    };
    
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [isMobile]);

  // Particle animation and cleanup
  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles(prev => 
        prev
          .map(p => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.5, // gravity
          }))
          .filter(p => p.y < window.innerHeight + 100) // remove offscreen particles
      );
    }, 16);

    return () => clearInterval(interval);
  }, [particles]);

  const handleBountyClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const colors = ['#a78bfa', '#22d3ee', '#f472b6', '#c084fc', '#60a5fa'];
    
    // Create 12 particles emanating from click point
    const newParticles = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const speed = 3 + Math.random() * 4;
      
      return {
        id: Date.now() + i,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        color: colors[i % colors.length],
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // initial upward velocity
      };
    });

    setParticles(prev => [...prev, ...newParticles]);

    // Clean up after 2 seconds
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 2000);
  };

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

      {/* Click Ripple Effects - Desktop Only */}
      {!isMobile && (
        <div className="fixed inset-0 pointer-events-none z-10">
          <AnimatePresence>
            {ripples.map((ripple) => (
              <motion.div
                key={ripple.id}
                className="absolute rounded-full border-2 border-violet-400/50"
                style={{
                  left: ripple.x,
                  top: ripple.y,
                }}
                initial={{ width: 0, height: 0, x: 0, y: 0, opacity: 1 }}
                animate={{
                  width: 300,
                  height: 300,
                  x: -150,
                  y: -150,
                  opacity: 0,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Particle Burst Effects */}
      <div className="fixed inset-0 pointer-events-none z-20">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              left: particle.x,
              top: particle.y,
              width: 8,
              height: 8,
              backgroundColor: particle.color,
              boxShadow: `0 0 10px ${particle.color}`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        ))}
      </div>

      {/* Gradient Mesh Overlay */}
      {!isMobile && (
        <div className="fixed inset-0 pointer-events-none z-0 opacity-30">
          <motion.div
            className="absolute w-full h-full"
            style={{
              background: `
                radial-gradient(at ${20 + (mousePosition.x / window.innerWidth) * 30}% ${30 + (mousePosition.y / window.innerHeight) * 20}%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
                radial-gradient(at ${70 + (mousePosition.x / window.innerWidth) * 20}% ${60 + (mousePosition.y / window.innerHeight) * 30}%, rgba(34, 211, 238, 0.12) 0%, transparent 50%),
                radial-gradient(at ${40 + (mousePosition.x / window.innerWidth) * 25}% ${80 + (mousePosition.y / window.innerHeight) * 15}%, rgba(236, 72, 153, 0.10) 0%, transparent 50%)
              `,
            }}
            animate={{
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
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
              className="mb-24 pt-12 max-w-6xl mx-auto text-center"
            >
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
                  transition={{ 
                    duration: isMobile ? 0.15 : 0.5, 
                    delay: isMobile ? 0 : 0.5 + index * 0.1,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={!isMobile ? { 
                    y: -8, 
                    scale: 1.03,
                    transition: { duration: 0.3 }
                  } : {}}
                  onHoverStart={() => setHoveredStatIndex(index)}
                  onHoverEnd={() => setHoveredStatIndex(null)}
                  className="group relative overflow-hidden"
                  data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-card/80 dark:bg-slate-900/60 border-2 border-border/50 dark:border-white/10 group-hover:border-violet-400/60 transition-all duration-300 shadow-xl group-hover:shadow-violet-500/30 overflow-hidden">
                    {/* Frosted glass overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 dark:from-white/5 to-transparent rounded-2xl" />
                    <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/15 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500`} />
                    
                    {/* Glass Shimmer Effect */}
                    {!isMobile && (
                      <motion.div
                        className="absolute inset-0 pointer-events-none z-10"
                        initial={{ x: "-100%", skewX: -20 }}
                        animate={hoveredStatIndex === index ? {
                          x: "200%",
                          transition: { 
                            duration: 0.8,
                            ease: "easeInOut"
                          }
                        } : { x: "-100%" }}
                        style={{
                          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
                          width: "50%",
                        }}
                      />
                    )}
                    
                    <div className="relative">
                      <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 mb-3 shadow-lg shadow-${stat.color}-500/30`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-1 font-medium">{stat.label}</div>
                      <div className="text-2xl font-bold text-foreground mb-1">{stat.value}</div>
                      <div className="text-xs text-emerald-400 dark:text-emerald-400 font-mono font-semibold">{stat.change}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Active Bounties */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8 }}
              className="flex items-center justify-between mb-12 mt-8"
            >
              <div>
                <h2 className="text-4xl md:text-5xl font-bold mb-3">
                  <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                    Active Bounties
                  </span>
                </h2>
                <p className="text-muted-foreground">High-value campaigns waiting for creators</p>
              </div>
              <button 
                className="hidden md:flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full font-semibold hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
                data-testid="button-view-all-bounties"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bounties?.map((bounty, index) => (
                <motion.div
                  key={bounty.id}
                  initial={!isMobile ? { 
                    opacity: 0, 
                    scale: 0.8, 
                    filter: "blur(10px)" 
                  } : {}}
                  animate={!isMobile ? { 
                    opacity: 1, 
                    scale: 1, 
                    filter: "blur(0px)",
                    height: hoveredBountyIndex === index ? "auto" : "auto"
                  } : {}}
                  transition={!isMobile ? { 
                    duration: 0.8, 
                    delay: index * 0.15,
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                  } : {}}
                  whileHover={!isMobile ? { 
                    y: -12,
                    rotateX: 5,
                    rotateY: 5,
                    scale: 1.03,
                    transition: { duration: 0.3 }
                  } : {}}
                  style={!isMobile ? { 
                    perspective: 1000,
                    transformStyle: "preserve-3d"
                  } : {}}
                  className="group relative cursor-pointer"
                  onHoverStart={() => {
                    if (!isMobile) {
                      setHoveredBountyIndex(index);
                    }
                  }}
                  onHoverEnd={() => {
                    if (!isMobile) {
                      setHoveredBountyIndex(null);
                    }
                  }}
                  onClick={(e) => {
                    // Toggle accordion on touch devices or click
                    if (expandedBountyIndex === index) {
                      setExpandedBountyIndex(null);
                    } else {
                      setExpandedBountyIndex(index);
                      handleBountyClick(e);
                    }
                  }}
                  onDoubleClick={() => {
                    // Double click/tap opens the full modal
                    handleExpandBounty(bounty);
                  }}
                  data-testid={`bounty-card-${bounty.id}`}
                >
                  <div className="relative h-full rounded-2xl backdrop-blur-2xl bg-card/90 dark:bg-slate-900/70 border-2 border-border/50 dark:border-white/10 group-hover:border-violet-400/80 transition-all duration-300 overflow-hidden shadow-2xl group-hover:shadow-violet-500/50 group-hover:shadow-2xl">
                    {/* Liquid Fill Animation */}
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 pointer-events-none z-0"
                      initial={{ scaleY: 0 }}
                      animate={(hoveredBountyIndex === index || expandedBountyIndex === index) ? {
                        scaleY: 1,
                        transition: {
                          duration: 0.6,
                          ease: "easeOut"
                        }
                      } : { scaleY: 0 }}
                      style={{
                        transformOrigin: "bottom",
                        background: "linear-gradient(to top, rgba(139, 92, 246, 0.15), rgba(168, 85, 247, 0.1), transparent)",
                        height: "100%",
                      }}
                    />

                    {/* Glow Pulse Effect */}
                    <motion.div 
                      className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 pointer-events-none"
                      style={{
                        background: "linear-gradient(45deg, rgba(139, 92, 246, 0.3), rgba(168, 85, 247, 0.3), rgba(192, 132, 252, 0.3))",
                        filter: "blur(20px)",
                      }}
                      animate={{
                        scale: [1, 1.05, 1],
                        opacity: [0, 0.6, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    
                    {/* Frosted glass shine */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 dark:from-white/5 via-transparent to-transparent opacity-50" />
                    
                    {/* Image Header */}
                    <div className="relative h-48 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-500 to-purple-600 opacity-90" />
                      <div className="absolute inset-0 backdrop-blur-sm bg-black/10" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Play className="w-16 h-16 text-white/90 drop-shadow-lg" />
                      </div>
                      
                      {/* Category Badge */}
                      <div className="absolute top-4 left-4">
                        <div className="px-3 py-1.5 rounded-full backdrop-blur-xl bg-foreground/70 dark:bg-black/50 border-2 border-white/20 text-xs font-semibold text-white shadow-lg">
                          UGC Campaign
                        </div>
                      </div>

                      {/* Engagement Score */}
                      <div className="absolute top-4 right-4">
                        <div className="flex items-center gap-1 px-3 py-1.5 rounded-full backdrop-blur-xl bg-foreground/70 dark:bg-black/50 border-2 border-emerald-400/40 text-xs font-bold text-emerald-400 shadow-lg shadow-emerald-500/20">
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
                        <div className="text-center p-2 rounded-lg bg-muted/50 dark:bg-slate-800/50">
                          <div className="text-xs text-muted-foreground">Creators</div>
                          <div className="text-sm font-bold text-foreground">{bounty.currentParticipants || 0}</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-muted/50 dark:bg-slate-800/50">
                          <div className="text-xs text-muted-foreground">Max</div>
                          <div className="text-sm font-bold text-foreground">{bounty.maxParticipants || '∞'}</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-muted/50 dark:bg-slate-800/50">
                          <div className="text-xs text-muted-foreground">Views</div>
                          <div className="text-sm font-bold text-foreground">2.4M</div>
                        </div>
                      </div>

                      {/* Accordion Expanded Content */}
                      <AnimatePresence>
                        {(hoveredBountyIndex === index || expandedBountyIndex === index) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ 
                              height: "auto", 
                              opacity: 1,
                              transition: {
                                height: { duration: 0.4, ease: "easeOut" },
                                opacity: { duration: 0.3, delay: 0.1 }
                              }
                            }}
                            exit={{ 
                              height: 0, 
                              opacity: 0,
                              transition: {
                                height: { duration: 0.3, ease: "easeIn" },
                                opacity: { duration: 0.2 }
                              }
                            }}
                            className="overflow-hidden mb-4"
                          >
                            <div className="pt-4 border-t border-border/30">
                              <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-muted-foreground">Deadline</span>
                                  <span className="font-semibold text-foreground">7 days left</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-muted-foreground">Success Rate</span>
                                  <span className="font-semibold text-emerald-400">92%</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-muted-foreground">Avg. Completion</span>
                                  <span className="font-semibold text-foreground">3.2 days</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* CTA */}
                      <button 
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
                        data-testid={`button-start-bounty-${bounty.id}`}
                      >
                        Start Bounty
                      </button>
                    </div>

                    {/* Animated Border */}
                    <div className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-violet-500 to-purple-600 w-0 group-hover:w-full transition-all duration-300" />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Top Creators Leaderboard */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8 }}
              className="mt-24 mb-16 text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-3">
                <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                  Top Creators
                </span>
              </h2>
              <p className="text-muted-foreground mb-12">This month's highest earners</p>

              <div className="max-w-4xl mx-auto space-y-4">
                {[
                  { rank: 1, name: "Sarah Chen", earnings: "$42,500", bounties: 28, engagement: "98%" },
                  { rank: 2, name: "Marcus Rodriguez", earnings: "$38,200", bounties: 24, engagement: "96%" },
                  { rank: 3, name: "Aisha Patel", earnings: "$35,800", bounties: 22, engagement: "95%" }
                ].map((creator, index) => (
                  <motion.div
                    key={creator.rank}
                    initial={{ 
                      opacity: 0, 
                      x: -60 - (index * 20),
                      y: 40 + (index * 10)
                    }}
                    animate={{ 
                      opacity: 1, 
                      x: 0,
                      y: 0
                    }}
                    transition={{ 
                      duration: isMobile ? 0.3 : 0.7, 
                      delay: isMobile ? 0 : index * 0.2,
                      type: "spring",
                      stiffness: 80,
                      damping: 12
                    }}
                    whileHover={!isMobile ? {
                      x: 16,
                      scale: 1.02,
                      transition: { 
                        type: "spring",
                        stiffness: 400,
                        damping: 10
                      }
                    } : {}}
                    className="group relative"
                    data-testid={`creator-rank-${creator.rank}`}
                  >
                    <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-card/80 dark:bg-slate-900/70 border-2 border-border/50 dark:border-white/10 group-hover:border-violet-400/70 transition-all duration-300 shadow-2xl group-hover:shadow-violet-500/30">
                      {/* Frosted glass overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/10 dark:from-white/5 to-transparent rounded-2xl" />
                      
                      {/* Rank Badge */}
                      <div className="absolute -left-3 top-1/2 -translate-y-1/2 z-10">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-xl ${
                          creator.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-yellow-500/50' :
                          creator.rank === 2 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-slate-400/50' :
                          'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-500/50'
                        }`}>
                          {creator.rank === 1 ? <Crown className="w-6 h-6" /> : creator.rank}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pl-8">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                            {creator.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-foreground group-hover:text-violet-400 transition-colors">
                              {creator.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">{creator.bounties} bounties completed</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Earnings</div>
                            <div className="text-xl font-bold text-emerald-400 dark:text-emerald-400">{creator.earnings}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground">Engagement</div>
                            <div className="text-xl font-bold text-violet-400 dark:text-violet-400">{creator.engagement}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* CTA Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isMobile ? 0.2 : 0.8 }}
              className="mt-32 mb-16 max-w-4xl mx-auto text-center"
            >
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
