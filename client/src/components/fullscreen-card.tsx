import { motion } from "framer-motion";
import { ArrowLeft, Bookmark, Share2, Heart, MessageCircle, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Card } from "@shared/schema";

interface FullscreenCardProps {
  card: Card;
  onClose: () => void;
}

export default function FullscreenCard({ card, onClose }: FullscreenCardProps) {
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      y: 100 
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.8,
      y: 100,
      transition: {
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94]
      }
    }
  };

  const timeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
      data-testid="fullscreen-overlay"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
      
      {/* Card */}
      <motion.div
        className="relative w-[98vw] max-w-none max-h-[98vh] bg-card rounded-lg shadow-2xl overflow-hidden z-10 m-2"
        variants={cardVariants}
        onClick={(e) => e.stopPropagation()}
        data-testid={`fullscreen-card-${card.id}`}
      >
        {/* Header */}
        <div className="sticky top-0 bg-card/80 backdrop-blur-xl border-b border-border p-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-close-fullscreen"
            >
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </Button>
            <span className="font-medium text-foreground">Post Details</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-bookmark"
            >
              <Bookmark className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-share-fullscreen"
            >
              <Share2 className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(98vh-80px)]">
          <div className="p-6">
            {/* Image */}
            <div className="aspect-video rounded-xl overflow-hidden mb-6 shadow-lg">
              <img
                src={card.imageUrl}
                alt={card.title}
                className="w-full h-full object-cover"
                data-testid={`img-fullscreen-${card.id}`}
              />
            </div>

            {/* Author and Title */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                <User className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-2" data-testid={`text-fullscreen-title-${card.id}`}>
                  {card.title}
                </h1>
                <p className="text-muted-foreground text-sm" data-testid={`text-fullscreen-author-${card.id}`}>
                  {card.author} · {timeAgo(card.createdAt)}
                </p>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-sm max-w-none mb-8">
              <p className="text-foreground leading-relaxed" data-testid={`text-fullscreen-content-${card.id}`}>
                {card.content}
              </p>
              <p className="text-foreground leading-relaxed mt-4">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
              </p>
              <p className="text-foreground leading-relaxed mt-4">
                Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between py-4 border-t border-border">
              <Button
                variant="secondary"
                className="flex items-center gap-2 px-4 py-2 hover:bg-accent hover:text-accent-foreground"
                data-testid={`button-like-fullscreen-${card.id}`}
              >
                <Heart className="h-4 w-4 text-accent" />
                <span className="font-medium">{card.likes}</span>
              </Button>
              <Button
                variant="secondary"
                className="flex items-center gap-2 px-4 py-2 hover:bg-primary hover:text-primary-foreground"
                data-testid={`button-comment-fullscreen-${card.id}`}
              >
                <MessageCircle className="h-4 w-4" />
                <span className="font-medium">{card.comments}</span>
              </Button>
              <Button
                variant="secondary"
                className="flex items-center gap-2 px-4 py-2"
                data-testid={`button-share-action-${card.id}`}
              >
                <Share2 className="h-4 w-4" />
                <span className="font-medium">{card.shares}</span>
              </Button>
            </div>

            {/* Comments Section */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-foreground mb-4">Comments</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">@user123</p>
                    <p className="text-sm text-muted-foreground mt-1">Great content! Thanks for sharing.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">@designfan</p>
                    <p className="text-sm text-muted-foreground mt-1">This is exactly what I needed to see today!</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
