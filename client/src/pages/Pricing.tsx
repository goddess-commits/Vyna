import { useState } from "react";
import { Link } from "wouter";
import { Check, X, Zap, Crown, Sparkles, Star, ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";
import type { SubscriptionTier } from "@shared/tier-config";

const tiers = [
  {
    id: "free" as SubscriptionTier,
    name: "Free",
    price: 0,
    period: "month",
    description: "Perfect for trying out the platform",
    colorClass: "violet",
    gradient: "from-violet-500 to-violet-600",
    features: [
      "250 credits/month",
      "720p exports",
      "Watermarked outputs",
      "3 active projects",
      "5GB storage",
      "Free community templates",
      "Basic commercial use",
    ],
    cta: "Get Started",
    ctaLink: "/signup",
    popular: false,
    bestValue: false,
  },
  {
    id: "creator" as SubscriptionTier,
    name: "Creator",
    price: 19,
    period: "month",
    description: "Ideal for solo creators and freelancers",
    colorClass: "cyan",
    gradient: "from-cyan-500 to-cyan-600",
    features: [
      "2,000 credits/month",
      "1080p exports",
      "No watermark",
      "Unlimited projects",
      "50GB storage",
      "500+ premium templates",
      "Full commercial license",
    ],
    cta: "Upgrade to Creator",
    ctaLink: "/usage", // Redirects to usage dashboard; will connect to Stripe in task 4
    popular: true,
    bestValue: false,
  },
  {
    id: "pro" as SubscriptionTier,
    name: "Pro",
    price: 49,
    period: "month",
    description: "Best for small teams and agencies",
    colorClass: "pink",
    gradient: "from-pink-500 to-pink-600",
    features: [
      "8,000 credits/month",
      "4K exports",
      "Everything in Creator",
      "Team collaboration (3 seats)",
      "Advanced editing tools",
      "API access (500 req/day)",
      "200GB storage",
    ],
    cta: "Upgrade to Pro",
    ctaLink: "/usage", // Redirects to usage dashboard; will connect to Stripe in task 4
    popular: false,
    bestValue: true,
  },
  {
    id: "agency" as SubscriptionTier,
    name: "Agency",
    price: 99,
    period: "month",
    description: "Enterprise-grade for large teams",
    colorClass: "amber",
    gradient: "from-amber-500 to-amber-600",
    features: [
      "25,000 credits/month",
      "Everything in Pro",
      "Unlimited seats",
      "White-label exports",
      "Custom integrations",
      "500GB storage",
      "Priority support",
    ],
    cta: "Contact Sales",
    ctaLink: "mailto:sales@vyna.live?subject=Agency Plan Inquiry",
    popular: false,
    bestValue: false,
  },
];

const comparisonFeatures = [
  { name: "Monthly Credits", free: "250", creator: "2,000", pro: "8,000", agency: "25,000" },
  { name: "Max Resolution", free: "720p", creator: "1080p", pro: "4K", agency: "4K" },
  { name: "No Watermark", free: false, creator: true, pro: true, agency: true },
  { name: "Active Projects", free: "3", creator: "Unlimited", pro: "Unlimited", agency: "Unlimited" },
  { name: "Storage", free: "5GB", creator: "50GB", pro: "200GB", agency: "500GB" },
  { name: "Team Seats", free: "1", creator: "1", pro: "3", agency: "Unlimited" },
  { name: "Premium Templates", free: false, creator: true, pro: true, agency: true },
  { name: "Commercial Use", free: "Basic", creator: "Full", pro: "Full", agency: "Full" },
  { name: "API Access", free: false, creator: false, pro: "500/day", agency: "Unlimited" },
  { name: "Custom Integrations", free: false, creator: false, pro: false, agency: true },
  { name: "White-label", free: false, creator: false, pro: false, agency: true },
];

const faqs = [
  {
    question: "How do credits work?",
    answer: "Credits are used to generate AI content. Different providers have different costs: image generation typically uses 10-50 credits, while video generation can use 100-500 credits depending on length and quality. Your credits reset monthly and don't roll over.",
  },
  {
    question: "Can I upgrade or downgrade anytime?",
    answer: "Yes! You can change your plan at any time. Upgrades take effect immediately, and you'll be charged the prorated difference. Downgrades take effect at the end of your current billing period.",
  },
  {
    question: "What's the refund policy?",
    answer: "We offer a 7-day money-back guarantee on all paid plans. If you're not satisfied within the first 7 days, contact our support team for a full refund. No questions asked.",
  },
  {
    question: "Do unused credits roll over?",
    answer: "No, credits reset at the beginning of each billing cycle. However, any content you've created remains in your account indefinitely (within your storage limits).",
  },
  {
    question: "What's included in commercial use?",
    answer: "The Free plan includes basic commercial rights for small-scale use. Creator, Pro, and Agency plans include full commercial licenses, allowing you to use generated content in client work, advertising campaigns, and commercial products without restrictions.",
  },
  {
    question: "Can I cancel anytime?",
    answer: "Absolutely! There are no lock-in contracts. You can cancel your subscription at any time from your account settings. Your plan will remain active until the end of your current billing period.",
  },
];

export default function Pricing() {
  const { subscription, isLoading } = useAuth();
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");

  const currentTier = subscription?.tier || "free";

  const getDiscountedPrice = (price: number) => {
    return billingPeriod === "annual" ? Math.floor(price * 0.8) : price;
  };

  const isCurrentTier = (tierId: SubscriptionTier) => {
    return currentTier === tierId;
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div 
          className="animated-bg-orb w-[500px] h-[500px] top-[-10%] right-[-10%]"
          style={{ background: 'hsl(258 90% 66%)' }}
        />
        <div 
          className="animated-bg-orb w-[400px] h-[400px] bottom-[-10%] left-[-10%]"
          style={{ background: 'hsl(188 86% 53%)' }}
        />
        <div 
          className="animated-bg-orb w-[350px] h-[350px] top-[40%] left-[40%]"
          style={{ background: 'hsl(330 81% 60%)' }}
        />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 border-b border-border/50 backdrop-blur-xl bg-background/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link 
              href="/" 
              className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity" 
              data-testid="link-home"
            >
              Vyna
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/studio">
                <Button variant="ghost" size="sm" data-testid="button-studio">
                  Studio
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" data-testid="button-login">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="gradient-text">AI-Powered Ad Creation</span>
              <br />
              at Any Scale
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Professional-grade video and image generation with multi-provider access.
              <br className="hidden md:block" />
              From solo creators to agencies.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-sm font-medium ${billingPeriod === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingPeriod(billingPeriod === "monthly" ? "annual" : "monthly")}
                className="relative w-16 h-8 rounded-full bg-muted transition-colors"
                aria-label="Toggle billing period"
                data-testid="toggle-billing-period"
              >
                <div className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-primary transition-transform ${billingPeriod === 'annual' ? 'translate-x-8' : ''}`} />
              </button>
              <span className={`text-sm font-medium ${billingPeriod === 'annual' ? 'text-foreground' : 'text-muted-foreground'}`}>
                Annual
                <Badge variant="secondary" className="ml-2 bg-green-500/10 text-green-600 dark:text-green-400">
                  Save 20%
                </Badge>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="relative z-10 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tiers.map((tier, index) => {
              const isCurrent = isCurrentTier(tier.id);
              const displayPrice = getDiscountedPrice(tier.price);
              
              return (
                <motion.div
                  key={tier.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative group ${tier.popular || tier.bestValue ? 'lg:-mt-4' : ''}`}
                  data-testid={`pricing-card-${tier.id}`}
                >
                  {/* Popular/Best Value Badge */}
                  {tier.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <Badge className="bg-gradient-to-r from-violet-500 to-purple-600 text-white border-0 shadow-lg px-4 py-1">
                        <Star className="w-3 h-3 mr-1" />
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  {tier.bestValue && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0 shadow-lg px-4 py-1">
                        <Zap className="w-3 h-3 mr-1" />
                        Best Value
                      </Badge>
                    </div>
                  )}

                  {/* Card */}
                  <div className={`relative h-full p-8 rounded-2xl glass glass-hover transition-all duration-300 ${
                    tier.popular || tier.bestValue ? 'border-2' : ''
                  } ${
                    tier.popular ? 'border-violet-400/50' : tier.bestValue ? 'border-green-400/50' : ''
                  }`}>
                    {/* Current Plan Badge */}
                    {isCurrent && (
                      <div className="absolute top-4 right-4">
                        <Badge variant="secondary" className="bg-primary/10 text-primary">
                          <Crown className="w-3 h-3 mr-1" />
                          Current Plan
                        </Badge>
                      </div>
                    )}

                    {/* Tier Name Badge */}
                    <div className="mb-6">
                      <Badge 
                        className={`bg-gradient-to-r ${tier.gradient} text-white border-0 px-4 py-1.5 text-sm font-semibold shadow-lg`}
                        data-testid={`badge-tier-${tier.id}`}
                      >
                        {tier.name}
                      </Badge>
                    </div>

                    {/* Price */}
                    <div className="mb-6">
                      <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-bold" data-testid={`price-${tier.id}`}>
                          ${displayPrice}
                        </span>
                        <span className="text-muted-foreground">
                          /{billingPeriod === "annual" ? "year" : "month"}
                        </span>
                      </div>
                      {billingPeriod === "annual" && tier.price > 0 && (
                        <p className="text-sm text-muted-foreground mt-1">
                          ${tier.price}/month billed monthly
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-2">
                        {tier.description}
                      </p>
                    </div>

                    {/* Features */}
                    <ul className="space-y-3 mb-8" data-testid={`features-${tier.id}`}>
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    {tier.id === "agency" ? (
                      <a href={tier.ctaLink}>
                        <Button
                          className={`w-full bg-gradient-to-r ${tier.gradient} hover:opacity-90 text-white border-0 shadow-lg`}
                          size="lg"
                          data-testid={`button-cta-${tier.id}`}
                        >
                          <Mail className="w-4 h-4 mr-2" />
                          {tier.cta}
                        </Button>
                      </a>
                    ) : (
                      <Link href={tier.id === "free" ? tier.ctaLink : tier.ctaLink}>
                        <Button
                          className={`w-full ${
                            tier.id === "free"
                              ? "variant-outline"
                              : `bg-gradient-to-r ${tier.gradient} hover:opacity-90 text-white border-0 shadow-lg`
                          }`}
                          size="lg"
                          disabled={isCurrent}
                          data-testid={`button-cta-${tier.id}`}
                        >
                          {isCurrent ? (
                            "Current Plan"
                          ) : (
                            <>
                              {tier.cta}
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison Table */}
      <section className="relative z-10 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">
            <span className="gradient-text">Compare Plans</span>
          </h2>
          
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="comparison-table">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left p-4 font-semibold">Feature</th>
                    <th className="text-center p-4 font-semibold">Free</th>
                    <th className="text-center p-4 font-semibold bg-cyan-500/5">Creator</th>
                    <th className="text-center p-4 font-semibold bg-pink-500/5">Pro</th>
                    <th className="text-center p-4 font-semibold">Agency</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonFeatures.map((feature, index) => (
                    <tr key={index} className="border-b border-border/50 last:border-0">
                      <td className="p-4 font-medium">{feature.name}</td>
                      <td className="p-4 text-center">
                        {typeof feature.free === "boolean" ? (
                          feature.free ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" data-testid={`check-free-${index}`} />
                          ) : (
                            <X className="w-5 h-5 text-red-400 mx-auto" data-testid={`x-free-${index}`} />
                          )
                        ) : (
                          <span data-testid={`value-free-${index}`}>{feature.free}</span>
                        )}
                      </td>
                      <td className="p-4 text-center bg-cyan-500/5">
                        {typeof feature.creator === "boolean" ? (
                          feature.creator ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" data-testid={`check-creator-${index}`} />
                          ) : (
                            <X className="w-5 h-5 text-red-400 mx-auto" data-testid={`x-creator-${index}`} />
                          )
                        ) : (
                          <span data-testid={`value-creator-${index}`}>{feature.creator}</span>
                        )}
                      </td>
                      <td className="p-4 text-center bg-pink-500/5">
                        {typeof feature.pro === "boolean" ? (
                          feature.pro ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" data-testid={`check-pro-${index}`} />
                          ) : (
                            <X className="w-5 h-5 text-red-400 mx-auto" data-testid={`x-pro-${index}`} />
                          )
                        ) : (
                          <span data-testid={`value-pro-${index}`}>{feature.pro}</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        {typeof feature.agency === "boolean" ? (
                          feature.agency ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" data-testid={`check-agency-${index}`} />
                          ) : (
                            <X className="w-5 h-5 text-red-400 mx-auto" data-testid={`x-agency-${index}`} />
                          )
                        ) : (
                          <span data-testid={`value-agency-${index}`}>{feature.agency}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="relative z-10 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">
            <span className="gradient-text">Frequently Asked Questions</span>
          </h2>

          <Accordion type="single" collapsible className="space-y-4" data-testid="faq-accordion">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="glass rounded-xl px-6 border-0"
                data-testid={`faq-item-${index}`}
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 pb-32 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass rounded-2xl p-12">
            <Sparkles className="w-12 h-12 mx-auto mb-6 text-primary" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to get started?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join thousands of creators using Vyna to create stunning AI-powered ads.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-violet-500 to-purple-600 hover:opacity-90 text-white border-0 shadow-lg px-8"
                  data-testid="button-final-cta-signup"
                >
                  Start Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <a href="mailto:sales@vyna.live">
                <Button 
                  size="lg" 
                  variant="outline"
                  data-testid="button-final-cta-contact"
                >
                  Contact Sales
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
