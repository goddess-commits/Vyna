/**
 * Pre-built templates for common UGC ad types
 * Helps users generate professional ad content quickly
 */

export interface AdTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  imagePrompt: string;
  videoScript: string;
  icon: string;
}

export const AD_TEMPLATES: AdTemplate[] = [
  {
    id: "product-review",
    name: "Product Review",
    category: "testimonial",
    description: "Honest product review highlighting key features and benefits",
    imagePrompt: "Professional product photography, modern gadget on clean white background, studio lighting, commercial product shot, sharp focus",
    videoScript: "Hey everyone! I've been using [Product Name] for the past few weeks and I'm absolutely loving it. The quality is amazing, it's super easy to use, and it's completely changed how I [solve problem]. If you're looking for [solution], you need to check this out. Link in bio!",
    icon: "⭐"
  },
  {
    id: "unboxing",
    name: "Unboxing Experience",
    category: "reveal",
    description: "Exciting unboxing moment showing product packaging and first impressions",
    imagePrompt: "Premium product unboxing scene, luxury packaging, hands opening elegant box, soft natural lighting, anticipation moment",
    videoScript: "OMG, it finally arrived! Let's unbox this together. Look at this packaging - it's so premium! And here it is... wow, even better than the pictures. The attention to detail is incredible. I can't wait to try this out!",
    icon: "📦"
  },
  {
    id: "before-after",
    name: "Before & After",
    category: "transformation",
    description: "Dramatic transformation showing results and impact",
    imagePrompt: "Split screen before and after comparison, dramatic transformation, professional photography, clear visual difference",
    videoScript: "You won't believe the difference! This is me before using [Product Name], and this is after just [timeframe]. The results speak for themselves. No filters, no tricks - just real results. Ready to transform your [area]?",
    icon: "✨"
  },
  {
    id: "lifestyle",
    name: "Lifestyle Integration",
    category: "lifestyle",
    description: "Show product naturally integrated into daily life",
    imagePrompt: "Lifestyle photography, product in everyday use, natural setting, candid moment, warm lighting, authentic feel",
    videoScript: "Here's how [Product Name] fits into my daily routine. Every morning, I [use product], and it's become such an essential part of my day. It's not just about the product - it's about the lifestyle upgrade it brings. Trust me, you'll love it too!",
    icon: "🌟"
  },
  {
    id: "tutorial",
    name: "How-To Tutorial",
    category: "education",
    description: "Step-by-step guide showing how to use the product",
    imagePrompt: "Step-by-step tutorial imagery, hands demonstrating product use, clear instructional photography, bright lighting",
    videoScript: "Let me show you how easy this is! Step one: [action]. Step two: [action]. And step three: [action]. That's it! In just [time], you can [achieve result]. It's so simple, anyone can do it. Ready to try?",
    icon: "🎓"
  },
  {
    id: "comparison",
    name: "Product Comparison",
    category: "review",
    description: "Compare product with alternatives, highlighting unique advantages",
    imagePrompt: "Side-by-side product comparison, multiple items arranged neatly, professional photography, neutral background",
    videoScript: "I've tried [competitors], but nothing compares to [Product Name]. Here's why: it's [benefit 1], it's [benefit 2], and unlike the others, it actually [unique feature]. Save yourself time and money - go straight to the best option!",
    icon: "🏆"
  },
  {
    id: "pain-solution",
    name: "Problem-Solution",
    category: "storytelling",
    description: "Address a common problem and present the product as the solution",
    imagePrompt: "Problem-solving concept image, relieved expression, product as hero, before-after mood, emotional photography",
    videoScript: "Struggling with [problem]? I was too, until I discovered [Product Name]. It completely solved my [specific issue] and now I can finally [desired outcome]. If you're dealing with this frustration, you need to try this. Game changer!",
    icon: "💡"
  },
  {
    id: "seasonal",
    name: "Seasonal Promo",
    category: "timely",
    description: "Seasonal or holiday-themed promotion",
    imagePrompt: "Seasonal themed product photography, holiday decorations, festive colors, gift-giving atmosphere, warm cozy lighting",
    videoScript: "Looking for the perfect gift this [season/holiday]? Let me save you hours of searching - [Product Name] is the answer! Everyone I've gifted this to absolutely loves it. Plus, right now there's [offer]. Don't miss out!",
    icon: "🎁"
  },
  {
    id: "testimonial",
    name: "Personal Testimonial",
    category: "testimonial",
    description: "Authentic personal story and recommendation",
    imagePrompt: "Authentic portrait with product, genuine smile, natural lighting, candid photography, trustworthy feel",
    videoScript: "I have to be honest with you - I was skeptical at first. But after [timeframe] of using [Product Name], I'm a total convert. It's rare to find something that actually delivers on its promises. This is one of those rare finds. Highly recommend!",
    icon: "💬"
  },
  {
    id: "feature-focus",
    name: "Feature Spotlight",
    category: "education",
    description: "Highlight a specific standout feature in detail",
    imagePrompt: "Close-up detail shot, specific product feature highlighted, macro photography, technical precision, clean composition",
    videoScript: "Can we talk about this incredible feature for a second? [Product Name] has [specific feature], and it's absolutely revolutionary. Here's why it matters: [explain benefit]. This alone makes it worth getting. Mind blown!",
    icon: "🔍"
  }
];

export const TEMPLATE_CATEGORIES = [
  { id: "all", name: "All Templates" },
  { id: "testimonial", name: "Testimonials" },
  { id: "education", name: "Educational" },
  { id: "lifestyle", name: "Lifestyle" },
  { id: "storytelling", name: "Storytelling" },
  { id: "reveal", name: "Reveals" },
  { id: "transformation", name: "Transformations" },
  { id: "review", name: "Reviews" },
  { id: "timely", name: "Timely" }
];

export function getTemplatesByCategory(category: string): AdTemplate[] {
  if (category === "all") return AD_TEMPLATES;
  return AD_TEMPLATES.filter(t => t.category === category);
}

export function getTemplateById(id: string): AdTemplate | undefined {
  return AD_TEMPLATES.find(t => t.id === id);
}
