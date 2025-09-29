import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Sparkles, 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  ArrowRight,
  Play,
  Star,
  CheckCircle
} from "lucide-react";

export default function Landing() {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: "easeOut" }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const features = [
    {
      icon: Sparkles,
      title: "AI-Powered UGC Generation",
      description: "Transform product descriptions into engaging user-generated content ads in seconds"
    },
    {
      icon: TrendingUp,
      title: "Boost Conversions",
      description: "Increase conversion rates by up to 300% with authentic-looking user testimonials"
    },
    {
      icon: Target,
      title: "Precision Targeting",
      description: "AI analyzes your audience to create content that resonates with your ideal customers"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Generate dozens of high-performing ad variations in minutes, not hours"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Marketing Director",
      company: "TechFlow",
      content: "Vyna increased our conversion rate by 280% in just 30 days. The AI-generated UGC looks incredibly authentic.",
      rating: 5
    },
    {
      name: "Marcus Rodriguez",
      role: "E-commerce Owner",
      company: "StyleCo",
      content: "From struggling with ad creative to scaling profitably. Vyna's AI UGC is a game-changer for our brand.",
      rating: 5
    },
    {
      name: "Emily Watson",
      role: "Growth Manager",
      company: "FitnessPro",
      content: "The quality of AI-generated testimonials is mind-blowing. Our ROAS improved by 150% immediately.",
      rating: 5
    }
  ];

  const stats = [
    { value: "300%", label: "Avg. Conversion Increase" },
    { value: "50M+", label: "AI Ads Generated" },
    { value: "15,000+", label: "Happy Customers" },
    { value: "99.2%", label: "Uptime Guarantee" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative neural-pattern pt-20 pb-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Navigation */}
          <motion.nav 
            className="flex items-center justify-between mb-16"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="vyna-gradient text-primary-foreground px-4 py-2 rounded-lg font-bold text-2xl">
              Vyna
            </div>
            <div className="flex items-center gap-6">
              <Button variant="ghost" className="text-muted-foreground hover:text-primary" data-testid="button-how-it-works">
                How it Works
              </Button>
              <Button variant="ghost" className="text-muted-foreground hover:text-primary" data-testid="button-pricing">
                Pricing
              </Button>
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground" data-testid="button-sign-in">
                Sign In
              </Button>
            </div>
          </motion.nav>

          {/* Hero Content */}
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-semibold mb-8 vyna-glow"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Sparkles className="h-4 w-4" />
              AI-Powered Marketing Revolution
            </motion.div>

            <motion.h1 
              className="text-6xl md:text-7xl font-bold leading-tight mb-8"
              {...fadeInUp}
              transition={{ delay: 0.3 }}
            >
              Grow customer conversion<br />
              with <span className="vyna-gradient-text">AI UGC ads</span>
            </motion.h1>

            <motion.p 
              className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed"
              {...fadeInUp}
              transition={{ delay: 0.4 }}
            >
              Transform your products into authentic-looking user testimonials that convert. 
              Our AI creates engaging UGC ads that boost conversions by up to 300%.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
              {...fadeInUp}
              transition={{ delay: 0.5 }}
            >
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg font-semibold transition-all hover:scale-105 hover:shadow-lg vyna-glow"
                data-testid="button-start-free-trial"
              >
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 px-8 py-6 text-lg font-semibold transition-all hover:scale-105"
                data-testid="button-watch-demo"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {stats.map((stat, index) => (
                <motion.div key={index} variants={fadeInUp} className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            {...fadeInUp}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Why choose <span className="vyna-gradient-text">Vyna</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powerful AI technology meets intuitive design to deliver results that transform your business
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {features.map((feature, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="vyna-shadow hover:vyna-shadow-hover transition-all duration-300 hover:-translate-y-2 border-border/50">
                  <CardContent className="p-6">
                    <div className="vyna-gradient p-3 rounded-lg w-fit mb-4">
                      <feature.icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            {...fadeInUp}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Trusted by <span className="vyna-gradient-text">15,000+</span> brands
            </h2>
            <p className="text-xl text-muted-foreground">
              See how Vyna is transforming businesses worldwide
            </p>
          </motion.div>

          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {testimonials.map((testimonial, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="vyna-shadow hover:vyna-shadow-hover transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-accent text-accent" />
                      ))}
                    </div>
                    <p className="text-foreground mb-6 leading-relaxed">"{testimonial.content}"</p>
                    <div className="flex items-center gap-3">
                      <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center font-bold">
                        {testimonial.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold">{testimonial.name}</div>
                        <div className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.company}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 neural-pattern relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            {...fadeInUp}
            className="vyna-gradient-border p-1 rounded-2xl mb-8 inline-block"
          >
            <div className="bg-card px-8 py-12 rounded-2xl">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to <span className="vyna-gradient-text">10x your conversions</span>?
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Join thousands of successful brands using AI-powered UGC ads to scale profitably
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                <Button 
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg font-semibold transition-all hover:scale-105 vyna-glow"
                  data-testid="button-get-started-cta"
                >
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="lg" 
                  className="px-8 py-6 text-lg font-semibold hover:bg-muted"
                  data-testid="button-talk-to-expert"
                >
                  Talk to an Expert
                </Button>
              </div>
              <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-accent" />
                  No credit card required
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-accent" />
                  14-day free trial
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-accent" />
                  Cancel anytime
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="vyna-gradient text-primary-foreground px-4 py-2 rounded-lg font-bold text-xl mb-4 md:mb-0">
              Vyna
            </div>
            <div className="text-sm text-muted-foreground text-center md:text-right">
              © 2025 Vyna. All rights reserved.<br />
              Built for the future of AI-powered marketing.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}