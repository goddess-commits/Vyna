import { useState } from "react";
import { Search, Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBounties } from "@/hooks/use-bounties";
import FeedCard from "@/components/feed-card";
import FullscreenCard from "@/components/fullscreen-card";
import AddCardModal from "@/components/add-card-modal";
import { motion, AnimatePresence } from "framer-motion";
import type { Bounty } from "@shared/schema";

export default function Home() {
  const [selectedBounty, setSelectedBounty] = useState<Bounty | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-card/80 backdrop-blur-xl border-b border-border z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">Feed</h1>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-search"
            >
              <Search className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-notifications"
            >
              <Bell className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button
              onClick={handleAddBounty}
              size="icon"
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 transition-all duration-300 shadow-lg"
              data-testid="button-add-bounty"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-20 pb-6 safe-area">
        <div className="max-w-4xl mx-auto px-4">

          {/* Feed Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="bg-card rounded-xl border border-border overflow-hidden animate-pulse"
                >
                  <div className="aspect-video bg-muted" />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-muted rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded" />
                      <div className="h-3 bg-muted rounded w-5/6" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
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

      {/* Fullscreen Bounty */}
      <AnimatePresence>
        {selectedBounty && (
          <FullscreenCard bounty={selectedBounty} onClose={handleCloseFullscreen} />
        )}
      </AnimatePresence>

      {/* Add Bounty Modal */}
      <AnimatePresence>
        {isAddModalOpen && <AddCardModal onClose={handleCloseAddModal} />}
      </AnimatePresence>
    </div>
  );
}
