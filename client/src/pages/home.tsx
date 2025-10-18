import { useState, useEffect } from "react";
import { Compass, Zap, Sparkles, LayoutGrid, Layers3, Moon, Sun, Microscope } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      {/* Animated Background Orbs - Lunar Monochrome */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0" style={{ contain: 'layout style paint' }}>
        <div 
          className="animated-bg-orb w-[500px] h-[500px] top-[-10%] right-[-10%]"
          style={{ 
            background: 'hsl(220 30% 28%)',
            animationDelay: '0s'
          }}
        />
        <div 
          className="animated-bg-orb w-[400px] h-[400px] bottom-[-10%] left-[-10%]"
          style={{ 
            background: 'hsl(210 8% 65%)',
            animationDelay: '-8s'
          }}
        />
        <div 
          className="animated-bg-orb w-[350px] h-[350px] top-[40%] left-[40%]"
          style={{ 
            background: 'hsl(220 30% 38%)',
            animationDelay: '-16s'
          }}
        />
      </div>

      {/* Navigation Header */}
      <nav className="fixed top-0 left-0 right-0 backdrop-blur-2xl bg-background/90 border-b-2 border-white/10 dark:border-white/10 shadow-xl z-50">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent-secondary/5 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <img src={vynaLogo} alt="Vyna Logo" className="w-8 h-8" />
              <span className="text-xl font-bold gradient-text">Vyna</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Design Demo Link */}
            <Link href="/demo/biotech">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-muted-foreground hover:text-foreground transition-all duration-200"
                aria-label="View design demo"
                data-testid="link-design-demo"
              >
                <Microscope className="h-4 w-4" />
                <span className="hidden lg:inline">Demo</span>
              </Button>
            </Link>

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
      <nav className="fixed bottom-0 left-0 right-0 backdrop-blur-2xl bg-background/90 border-t-2 border-white/10 dark:border-white/10 shadow-xl z-50 md:hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent-secondary/5 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 h-20 flex items-center justify-center">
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
    </div>
  );
}
