import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCreateCard } from "@/hooks/use-cards";
import { useToast } from "@/hooks/use-toast";

interface AddCardModalProps {
  onClose: () => void;
}

export default function AddCardModal({ onClose }: AddCardModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  
  const createCard = useCreateCard();
  const { toast } = useToast();

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  };

  const modalVariants = {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim() || !author.trim() || !imageUrl.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    try {
      await createCard.mutateAsync({
        title: title.trim(),
        content: content.trim(),
        author: author.trim(),
        imageUrl: imageUrl.trim(),
      });

      toast({
        title: "Success",
        description: "Card created successfully!",
      });

      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create card. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onClose}
      data-testid="add-card-modal"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
      
      {/* Modal */}
      <motion.div
        className="relative w-[90vw] max-w-2xl bg-card rounded-xl shadow-2xl z-10"
        variants={modalVariants}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-foreground">Create New Card</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary hover:bg-muted"
              data-testid="button-close-modal"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="title" className="block text-sm font-medium text-foreground mb-2">
                Title
              </Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter card title"
                className="w-full"
                data-testid="input-title"
              />
            </div>

            <div>
              <Label htmlFor="author" className="block text-sm font-medium text-foreground mb-2">
                Author
              </Label>
              <Input
                id="author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Enter author name (e.g., @username)"
                className="w-full"
                data-testid="input-author"
              />
            </div>

            <div>
              <Label htmlFor="content" className="block text-sm font-medium text-foreground mb-2">
                Content
              </Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Enter card content"
                rows={4}
                className="w-full resize-none"
                data-testid="input-content"
              />
            </div>

            <div>
              <Label htmlFor="imageUrl" className="block text-sm font-medium text-foreground mb-2">
                Image URL
              </Label>
              <Input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Enter image URL"
                className="w-full"
                data-testid="input-image-url"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCard.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-create"
              >
                {createCard.isPending ? "Creating..." : "Create Card"}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
