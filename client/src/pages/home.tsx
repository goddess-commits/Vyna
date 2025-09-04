import { useState } from "react";
import { Search, Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCards } from "@/hooks/use-cards";
import FeedCard from "@/components/feed-card";
import FullscreenCard from "@/components/fullscreen-card";
import AddCardModal from "@/components/add-card-modal";
import { motion, AnimatePresence } from "framer-motion";
import type { Card } from "@shared/schema";

export default function Home() {
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { data: cards, isLoading } = useCards();

  const handleExpandCard = (card: Card) => {
    setSelectedCard(card);
  };

  const handleCloseFullscreen = () => {
    setSelectedCard(null);
  };

  const handleAddCard = () => {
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
          </div>
        </div>
      </header>

      <main className="pt-20 pb-6 safe-area">
        <div className="max-w-4xl mx-auto px-4">
          {/* Add Card Button */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Button
              onClick={handleAddCard}
              className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg p-4 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-3 group h-auto"
              data-testid="button-add-card"
            >
              <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
              <span className="font-medium">Add New Card</span>
            </Button>
          </motion.div>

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
                {cards?.map((card, index) => (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.1,
                      ease: [0.25, 0.46, 0.45, 0.94],
                    }}
                  >
                    <FeedCard card={card} onExpand={handleExpandCard} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </main>

      {/* Fullscreen Card */}
      <AnimatePresence>
        {selectedCard && (
          <FullscreenCard card={selectedCard} onClose={handleCloseFullscreen} />
        )}
      </AnimatePresence>

      {/* Add Card Modal */}
      <AnimatePresence>
        {isAddModalOpen && <AddCardModal onClose={handleCloseAddModal} />}
      </AnimatePresence>
    </div>
  );
}
