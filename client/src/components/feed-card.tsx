import { motion } from "framer-motion";
import { Expand, Heart, MessageCircle, Share2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Card } from "@shared/schema";

interface FeedCardProps {
  card: Card;
  onExpand: (card: Card) => void;
}

export default function FeedCard({ card, onExpand }: FeedCardProps) {
  const handleExpand = () => {
    onExpand(card);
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
      className="bg-card rounded-xl shadow-sm border border-border relative overflow-hidden group cursor-pointer"
      whileHover={{
        y: -2,
        boxShadow: "0 8px 25px rgba(0, 122, 255, 0.15)",
      }}
      transition={{
        duration: 0.3,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      data-testid={`card-${card.id}`}
    >
      {/* Card Image */}
      <div className="aspect-video bg-secondary rounded-t-xl overflow-hidden">
        <motion.img
          src={card.imageUrl}
          alt={card.title}
          className="w-full h-full object-cover"
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          data-testid={`img-card-${card.id}`}
        />
      </div>

      {/* Card Content */}
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-1" data-testid={`text-title-${card.id}`}>
              {card.title}
            </h3>
            <p className="text-muted-foreground text-xs" data-testid={`text-author-${card.id}`}>
              {card.author} · {timeAgo(card.createdAt)}
            </p>
          </div>
        </div>

        <p className="text-foreground text-sm leading-relaxed mb-4 line-clamp-3" data-testid={`text-content-${card.id}`}>
          {card.content}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3 text-accent" />
            <span data-testid={`text-likes-${card.id}`}>{card.likes}</span>
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="h-3 w-3" />
            <span data-testid={`text-comments-${card.id}`}>{card.comments}</span>
          </span>
          <span className="flex items-center gap-1">
            <Share2 className="h-3 w-3" />
            <span data-testid={`text-shares-${card.id}`}>{card.shares}</span>
          </span>
        </div>
      </div>

      {/* Fixed Expand Button */}
      <Button
        onClick={handleExpand}
        size="icon"
        className="absolute bottom-4 right-4 w-10 h-10 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
        data-testid={`button-expand-${card.id}`}
      >
        <Expand className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
