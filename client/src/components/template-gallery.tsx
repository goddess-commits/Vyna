import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Template } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Sparkles, Video, Crown, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const CATEGORIES = [
  { id: "all", name: "All Templates", icon: Sparkles },
  { id: "product_demo", name: "Product Demo", icon: Video },
  { id: "testimonial", name: "Testimonials", icon: Sparkles },
  { id: "social", name: "Social Media", icon: Sparkles },
  { id: "explainer", name: "Explainers", icon: Sparkles },
  { id: "promo", name: "Promotions", icon: Sparkles },
  { id: "announcement", name: "Announcements", icon: Sparkles },
];

interface TemplateGalleryProps {
  onSelectTemplate: (template: Template) => void;
}

export default function TemplateGallery({ onSelectTemplate }: TemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const { data: templates = [], isLoading } = useQuery<Template[]>({
    queryKey: ["/api/studio/templates", { 
      category: selectedCategory !== "all" ? selectedCategory : undefined,
      search: searchQuery || undefined,
      premium: false
    }],
  });

  const handleUseTemplate = (template: Template) => {
    onSelectTemplate(template);
    setPreviewTemplate(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-violet-400" />
          <h2 className="text-2xl font-bold text-white">Template Library</h2>
        </div>
        <p className="text-slate-400">
          Choose from professionally crafted templates to jumpstart your video creation
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          data-testid="input-template-search"
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-slate-900/40 border-slate-700/50 backdrop-blur-xl text-white placeholder:text-slate-500"
        />
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full justify-start overflow-x-auto bg-slate-900/40 backdrop-blur-xl border border-slate-700/30">
          {CATEGORIES.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.id}
              data-testid={`tab-category-${category.id}`}
              className="gap-2 data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-300"
            >
              <category.icon className="w-4 h-4" />
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Templates Grid */}
        <TabsContent value={selectedCategory} className="mt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="bg-slate-900/40 border-slate-700/30 backdrop-blur-xl animate-pulse">
                  <CardHeader className="h-32"></CardHeader>
                </Card>
              ))}
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No templates found</p>
              <p className="text-slate-500 text-sm mt-2">Try adjusting your search or category filter</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  data-testid={`card-template-${template.id}`}
                  className="group bg-slate-900/40 border-slate-700/30 backdrop-blur-xl hover:bg-slate-900/60 hover:border-violet-500/30 transition-all cursor-pointer"
                  onClick={() => setPreviewTemplate(template)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <CardTitle className="text-lg text-white group-hover:text-violet-300 transition-colors">
                        {template.name}
                      </CardTitle>
                      {template.isPremium && (
                        <Crown className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                      )}
                    </div>
                    <CardDescription className="text-slate-400 line-clamp-2">
                      {template.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className="bg-violet-500/10 border-violet-500/30 text-violet-300 text-xs"
                      >
                        {template.category.replace('_', ' ')}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="bg-slate-700/30 border-slate-600/30 text-slate-300 text-xs"
                      >
                        {template.provider === 'huggingface' ? 'HuggingFace' : 
                         template.provider === 'tavus' ? 'Tavus Avatar' :
                         template.provider === 'pika' ? 'Pika' : 'Kling'}
                      </Badge>
                      {template.duration && (
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="w-3 h-3" />
                          {template.duration}s
                        </div>
                      )}
                    </div>
                    <Button
                      data-testid={`button-use-template-${template.id}`}
                      size="sm"
                      className="w-full bg-violet-500 hover:bg-violet-600 text-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUseTemplate(template);
                      }}
                    >
                      Use Template
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="bg-slate-900 border-slate-700/50 backdrop-blur-2xl max-w-2xl text-white">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <DialogTitle className="text-2xl">{previewTemplate?.name}</DialogTitle>
              {previewTemplate?.isPremium && (
                <Crown className="w-5 h-5 text-yellow-400" />
              )}
            </div>
            <DialogDescription className="text-slate-400">
              {previewTemplate?.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Metadata */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-violet-500/20 border-violet-500/30 text-violet-300">
                {previewTemplate?.category.replace('_', ' ')}
              </Badge>
              <Badge className="bg-slate-700/30 border-slate-600/30 text-slate-300">
                {previewTemplate?.provider === 'huggingface' ? 'HuggingFace CogVideoX' : 
                 previewTemplate?.provider === 'tavus' ? 'Tavus Avatar' :
                 previewTemplate?.provider === 'pika' ? 'Pika v2.2' : 'Kling 2.1'}
              </Badge>
              {previewTemplate?.duration && (
                <Badge className="bg-slate-700/30 border-slate-600/30 text-slate-300">
                  <Clock className="w-3 h-3 mr-1" />
                  {previewTemplate.duration} seconds
                </Badge>
              )}
            </div>

            {/* Prompt Preview */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-300">Prompt</h4>
              <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-700/30 max-h-64 overflow-y-auto">
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {previewTemplate?.prompt}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <Button
                data-testid="button-preview-use"
                className="flex-1 bg-violet-500 hover:bg-violet-600 text-white"
                onClick={() => previewTemplate && handleUseTemplate(previewTemplate)}
              >
                Use This Template
              </Button>
              <Button
                data-testid="button-preview-close"
                variant="outline"
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
                onClick={() => setPreviewTemplate(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
