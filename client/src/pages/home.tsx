import { useState } from "react";
import { Compass, Zap, Sparkles, LayoutGrid, Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBounties } from "@/hooks/use-bounties";
import FeedCard from "@/components/feed-card";
import VerticalCard from "@/components/vertical-card";
import FullscreenCard from "@/components/fullscreen-card";
import AddCardModal from "@/components/add-card-modal";
import { motion, AnimatePresence } from "framer-motion";
import type { Bounty } from "@shared/schema";

type ViewMode = 'landscape' | 'vertical';

export default function Home() {
  const [selectedBounty, setSelectedBounty] = useState<Bounty | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('landscape');
  const [currentVerticalIndex, setCurrentVerticalIndex] = useState(0);
  const { data: bounties, isLoading } = useBounties();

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
    setCurrentVerticalIndex(0); // Reset to first card when switching modes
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
    <div className={`min-h-screen bg-background ${viewMode === 'vertical' ? 'overflow-hidden' : ''}`}>
      {viewMode === 'vertical' ? (
        /* Vertical TikTok-style View */
        <div className="relative h-screen w-full overflow-hidden">
          {!isLoading && bounties && bounties.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentVerticalIndex}
                initial={{ y: window.innerHeight }}
                animate={{ y: 0 }}
                exit={{ y: -window.innerHeight }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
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
                      ? 'bg-white' 
                      : 'bg-white/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Landscape Grid View */
        <main className="pt-6 pb-24 safe-area">
          <div className="max-w-4xl mx-auto px-4">

            {/* Feed Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-card rounded-xl border border-border overflow-hidden animate-pulse"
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
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                data-testid="feed-grid"
              >
                <AnimatePresence>
                  {bounties?.map((bounty, index) => (
                    <motion.div
                      key={bounty.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.1,
                        ease: [0.25, 0.46, 0.45, 0.94],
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

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-xl border-t border-border z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-search"
            >
              <Compass className="h-5 w-5 text-muted-foreground" />
            </Button>
            
            {/* View Mode Toggle */}
            <Button
              onClick={handleToggleViewMode}
              variant="ghost"
              size="icon"
              className={`w-10 h-10 rounded-full transition-all duration-300 ${
                viewMode === 'vertical' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-secondary hover:bg-muted text-muted-foreground'
              }`}
              data-testid="button-view-toggle"
            >
              {viewMode === 'landscape' ? (
                <LayoutGrid className="h-5 w-5" />
              ) : (
                <Layers3 className="h-5 w-5" />
              )}
            </Button>
          </div>
          
          <Button
            onClick={handleAddBounty}
            size="icon"
            className="w-14 h-14 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-all duration-300 shadow-lg"
            data-testid="button-add-bounty"
          >
            <Sparkles className="h-6 w-6" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            className="w-10 h-10 rounded-full bg-secondary hover:bg-muted"
            data-testid="button-notifications"
          >
            <Zap className="h-5 w-5 text-muted-foreground" />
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
