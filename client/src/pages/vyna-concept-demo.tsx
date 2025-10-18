import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, Users, Zap, DollarSign, Play, Eye, Heart, Share2, Award, Star, Crown, ChevronRight, Settings, Trophy, Target, TrendingDown, Clock, CheckCircle2, User, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import vynaLogo from "@assets/Vyna.live Logomark (Colourk) 1_1760739666692.png";

export default function VynaConceptDemo() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  
  const headerOpacity = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const mockBounties = [
    {
      id: 1,
      brand: "TechFlow",
      title: "Summer Product Launch",
      description: "Create authentic unboxing videos showcasing our new wireless earbuds",
      reward: 5000,
      creators: 847,
      submissions: 234,
      views: "2.4M",
      engagement: 94,
      category: "Tech",
      gradient: "from-violet-500 to-purple-600",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop"
    },
    {
      id: 2,
      brand: "FitLife",
      title: "30-Day Challenge",
      description: "Document your fitness transformation journey with our premium supplements",
      reward: 3500,
      creators: 1240,
      submissions: 456,
      views: "3.8M",
      engagement: 89,
      category: "Fitness",
      gradient: "from-cyan-500 to-blue-600",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop"
    },
    {
      id: 3,
      brand: "GlowUp",
      title: "Skincare Routine",
      description: "Share your morning skincare ritual featuring our new serum line",
      reward: 2800,
      creators: 2100,
      submissions: 789,
      views: "5.2M",
      engagement: 96,
      category: "Beauty",
      gradient: "from-pink-500 to-rose-600",
      image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&auto=format&fit=crop"
    }
  ];

  const topCreators = [
    { rank: 1, name: "Sarah Chen", earnings: "$42,500", bounties: 28, engagement: "98%" },
    { rank: 2, name: "Marcus Rodriguez", earnings: "$38,200", bounties: 24, engagement: "96%" },
    { rank: 3, name: "Aisha Patel", earnings: "$35,800", bounties: 22, engagement: "95%" }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background Grid */}
      <div className="fixed inset-0 opacity-15">
        <div className="absolute inset-0" 
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(139, 92, 246, 0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(139, 92, 246, 0.15) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-violet-400 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            transition={{
              duration: 15 + Math.random() * 15,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Interactive Cursor Glow */}
      <motion.div
        className="fixed w-96 h-96 rounded-full pointer-events-none mix-blend-screen z-0"
        style={{
          background: "radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)",
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
      />

      {/* Sticky Header */}
      <motion.nav 
        style={{ opacity: headerOpacity }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-2xl bg-slate-950/90 border-b-2 border-white/10 shadow-xl shadow-black/20"
      >
        {/* Frosted glass overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-transparent to-purple-500/5" />
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <button 
              className="flex items-center gap-2 text-violet-400 hover:text-violet-300 transition-colors"
              data-testid="link-back-home"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Vyna
            </button>
          </Link>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <img src={vynaLogo} alt="Vyna Logo" className="w-6 h-6" />
              <span className="text-sm font-mono text-slate-400">VYNA CONCEPT DEMO</span>
            </div>
            <motion.button
              onClick={() => setIsDashboardOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative group"
              data-testid="button-open-dashboard"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center border-2 border-violet-400/50 group-hover:border-violet-400 transition-all">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full" />
              </div>
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="max-w-7xl mx-auto w-full">
          {/* Hero Content */}
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-3 mb-8"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-violet-500/30 blur-2xl rounded-full" />
                <img src={vynaLogo} alt="Vyna Logo" className="w-20 h-20 relative" />
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-7xl md:text-8xl font-bold mb-6 tracking-tight"
            >
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Vyna
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-2xl md:text-3xl text-slate-300 mb-4 font-light"
            >
              AI-Powered UGC Ads Platform
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-lg text-slate-400 max-w-2xl mx-auto"
            >
              Connect brands with creators through intelligent bounty campaigns
            </motion.p>
          </div>

          {/* Stats Dashboard */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16"
          >
            {[
              { icon: DollarSign, label: "Total Rewards", value: "$2.4M", change: "+24%", color: "violet" },
              { icon: Users, label: "Active Creators", value: "12.5K", change: "+18%", color: "cyan" },
              { icon: TrendingUp, label: "Campaigns", value: "847", change: "+32%", color: "pink" },
              { icon: Eye, label: "Total Views", value: "124M", change: "+45%", color: "purple" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                whileHover={{ y: -4 }}
                className="group relative"
                data-testid={`stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
              >
                <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/60 border-2 border-white/10 hover:border-violet-400/50 transition-all duration-300 shadow-xl shadow-black/20">
                  {/* Frosted glass overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                  <div className={`absolute inset-0 bg-gradient-to-br from-${stat.color}-500/15 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-500`} />
                  
                  <div className="relative">
                    <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 mb-3 shadow-lg shadow-${stat.color}-500/30`}>
                      <stat.icon className="w-5 h-5 text-white" />
                    </div>
                    
                    <div className="text-sm text-slate-300 mb-1 font-medium">{stat.label}</div>
                    <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                    <div className="text-xs text-emerald-400 font-mono font-semibold">{stat.change}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Active Bounties */}
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-3">
                <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                  Active Bounties
                </span>
              </h2>
              <p className="text-slate-400">High-value campaigns waiting for creators</p>
            </div>
            <button 
              className="hidden md:flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full font-semibold hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
              data-testid="button-view-all-bounties"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockBounties.map((bounty, index) => (
              <motion.div
                key={bounty.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative"
                data-testid={`bounty-card-${bounty.id}`}
              >
                <div className="relative h-full rounded-2xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 hover:border-violet-400/60 transition-all duration-300 overflow-hidden shadow-2xl shadow-black/40">
                  {/* Frosted glass shine */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-50" />
                  
                  {/* Image Header */}
                  <div className="relative h-48 overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${bounty.gradient} opacity-90`} />
                    <div className="absolute inset-0 backdrop-blur-sm bg-black/10" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Play className="w-16 h-16 text-white/90 drop-shadow-lg" />
                    </div>
                    
                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                      <div className="px-3 py-1.5 rounded-full backdrop-blur-xl bg-black/50 border-2 border-white/20 text-xs font-semibold text-white shadow-lg">
                        {bounty.category}
                      </div>
                    </div>

                    {/* Engagement Score */}
                    <div className="absolute top-4 right-4">
                      <div className="flex items-center gap-1 px-3 py-1.5 rounded-full backdrop-blur-xl bg-black/50 border-2 border-emerald-400/40 text-xs font-bold text-emerald-400 shadow-lg shadow-emerald-500/20">
                        <Zap className="w-3 h-3" />
                        {bounty.engagement}%
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-violet-400">{bounty.brand}</h3>
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Award className="w-4 h-4" />
                        <span className="text-sm font-bold">${bounty.reward.toLocaleString()}</span>
                      </div>
                    </div>

                    <h4 className="text-xl font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">
                      {bounty.title}
                    </h4>

                    <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                      {bounty.description}
                    </p>

                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center p-2 rounded-lg bg-slate-800/50">
                        <div className="text-xs text-slate-400">Creators</div>
                        <div className="text-sm font-bold text-white">{bounty.creators}</div>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-slate-800/50">
                        <div className="text-xs text-slate-400">Submissions</div>
                        <div className="text-sm font-bold text-white">{bounty.submissions}</div>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-slate-800/50">
                        <div className="text-xs text-slate-400">Views</div>
                        <div className="text-sm font-bold text-white">{bounty.views}</div>
                      </div>
                    </div>

                    {/* CTA */}
                    <button 
                      className={`w-full py-3 rounded-xl bg-gradient-to-r ${bounty.gradient} font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105`}
                      data-testid={`button-start-bounty-${bounty.id}`}
                    >
                      Start Bounty
                    </button>
                  </div>

                  {/* Animated Border */}
                  <motion.div
                    className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${bounty.gradient}`}
                    initial={{ width: 0 }}
                    whileHover={{ width: "100%" }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Creators Leaderboard */}
      <section className="relative py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-3">
              <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                Top Creators
              </span>
            </h2>
            <p className="text-slate-400">This month's highest earners</p>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-4">
            {topCreators.map((creator, index) => (
              <motion.div
                key={creator.rank}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ x: 8 }}
                className="group relative"
                data-testid={`creator-rank-${creator.rank}`}
              >
                <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 hover:border-violet-400/50 transition-all duration-300 shadow-2xl shadow-black/30">
                  {/* Frosted glass overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                  
                  {/* Rank Badge */}
                  <div className="absolute -left-3 top-1/2 -translate-y-1/2 z-10">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-xl ${
                      creator.rank === 1 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-yellow-500/50' :
                      creator.rank === 2 ? 'bg-gradient-to-br from-slate-300 to-slate-400 text-slate-900 shadow-slate-400/50' :
                      'bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-500/50'
                    }`}>
                      {creator.rank === 1 ? <Crown className="w-6 h-6" /> : creator.rank}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pl-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                        {creator.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                          {creator.name}
                        </h3>
                        <p className="text-sm text-slate-400">{creator.bounties} bounties completed</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-sm text-slate-400">Earnings</div>
                        <div className="text-xl font-bold text-emerald-400">{creator.earnings}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-400">Engagement</div>
                        <div className="text-xl font-bold text-violet-400">{creator.engagement}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="relative p-16 rounded-3xl backdrop-blur-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 border-2 border-white/10 shadow-2xl shadow-violet-500/20">
            {/* Multi-layer glass effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent rounded-3xl" />
            <div className="absolute inset-0 bg-gradient-to-tl from-violet-500/10 via-transparent to-pink-500/10 rounded-3xl" />
            
            <div className="relative">
              <h2 className="text-5xl md:text-6xl font-bold mb-6">
                Ready to Launch
                <br />
                <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
                  Your Campaign?
                </span>
              </h2>
              <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                Join thousands of brands and creators transforming UGC advertising
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  className="px-10 py-5 bg-gradient-to-r from-violet-500 to-purple-600 rounded-full text-lg font-semibold hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 hover:scale-105"
                  data-testid="button-start-campaign"
                >
                  Start Campaign
                </button>
                <button 
                  className="px-10 py-5 border border-violet-500/30 rounded-full text-lg font-semibold hover:bg-violet-500/10 transition-all duration-300"
                  data-testid="button-browse-bounties"
                >
                  Browse Bounties
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-violet-500/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={vynaLogo} alt="Vyna Logo" className="w-8 h-8" />
              <span className="font-bold text-lg">Vyna</span>
            </div>
            <p className="font-mono text-sm text-slate-400">
              VYNA CONCEPT DEMO © 2025 - Interactive Design Preview
            </p>
          </div>
        </div>
      </footer>

      {/* Creator Dashboard Modal */}
      <Dialog open={isDashboardOpen} onOpenChange={setIsDashboardOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto backdrop-blur-2xl bg-slate-950/95 border-2 border-white/10 text-white shadow-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between pr-8">
              <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Creator Dashboard
              </DialogTitle>
              <button 
                onClick={() => setIsDashboardOpen(false)}
                className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                data-testid="button-close-dashboard"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            </div>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Profile & Settings Card */}
            <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                {/* Profile Info */}
                <div className="flex items-center gap-6">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="relative"
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                      A
                    </div>
                    <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 border-4 border-slate-900 flex items-center justify-center">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    </div>
                  </motion.div>

                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Alex Johnson</h3>
                    <p className="text-slate-400 mb-2">Professional Content Creator</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-slate-500">Joined March 2024</span>
                      <span className="text-violet-400 font-semibold">Verified Creator ✓</span>
                    </div>
                  </div>
                </div>

                {/* Theme Settings */}
                <div className="flex flex-col gap-3">
                  <div className="text-sm text-slate-400 mb-1">Appearance</div>
                  <div className="flex gap-2">
                    <button 
                      className="px-4 py-2 rounded-lg bg-slate-800 border border-violet-500/30 text-white font-semibold hover:border-violet-500/60 transition-all"
                      data-testid="button-theme-light"
                    >
                      Light
                    </button>
                    <button 
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold"
                      data-testid="button-theme-dark"
                    >
                      Dark
                    </button>
                  </div>
                  <button 
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-violet-500/20 text-slate-300 text-sm hover:border-violet-500/40 transition-all"
                    data-testid="button-profile-settings"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                </div>
              </div>
            </div>

            {/* Leaderboard Placement */}
            <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-gradient-to-br from-yellow-500/15 to-orange-500/15 border-2 border-yellow-400/30 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                    <Trophy className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">Leaderboard Rank</h3>
                    <p className="text-yellow-400 text-sm">You're in the top 5% of creators!</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                    #12
                  </div>
                  <div className="text-sm text-emerald-400 font-semibold flex items-center gap-1 justify-end">
                    <TrendingUp className="w-4 h-4" />
                    +3 this week
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Performance Analytics</h3>
              <div className="relative p-6 rounded-2xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 shadow-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl" />
                <div className="space-y-6">
                  {[
                    { label: "Content Quality Score", value: "96.8%", color: "bg-violet-500" },
                    { label: "Engagement Rate", value: "94.2%", color: "bg-cyan-500" },
                    { label: "Submission Success Rate", value: "92.5%", color: "bg-pink-500" },
                  ].map((metric, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300 font-semibold">{metric.label}</span>
                        <span className="font-mono text-lg font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                          {metric.value}
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-800/50 rounded-full overflow-hidden backdrop-blur-sm border border-violet-500/20">
                        <div className={`h-full ${metric.color} rounded-full relative`} style={{ width: metric.value }}>
                          <div className="absolute inset-0 bg-white/20" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bounties Submitted & Won */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Bounties Submitted */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-cyan-400" />
                  Bounties Submitted
                </h3>
                <div className="space-y-3">
                  {[
                    { brand: "TechFlow", status: "pending", time: "2 hours ago", gradient: "from-violet-500 to-purple-600" },
                    { brand: "FitLife", status: "reviewing", time: "1 day ago", gradient: "from-cyan-500 to-blue-600" },
                    { brand: "GlowUp", status: "pending", time: "3 days ago", gradient: "from-pink-500 to-rose-600" },
                  ].map((bounty, index) => (
                    <div
                      key={index}
                      className="relative p-4 rounded-xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 hover:border-violet-400/50 transition-all shadow-lg"
                      data-testid={`submitted-bounty-${index}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${bounty.gradient} flex items-center justify-center`}>
                            <Play className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-white">{bounty.brand}</h4>
                            <p className="text-xs text-slate-400">{bounty.time}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-yellow-400" />
                          <span className="text-sm font-semibold text-yellow-400 capitalize">{bounty.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bounties Won */}
              <div>
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  Bounties Won
                </h3>
                <div className="space-y-3">
                  {[
                    { brand: "StyleHub", earnings: "$2,800", views: "1.2M", gradient: "from-purple-500 to-pink-600" },
                    { brand: "TechGear", earnings: "$3,500", views: "890K", gradient: "from-blue-500 to-cyan-600" },
                    { brand: "EcoLiving", earnings: "$2,200", views: "750K", gradient: "from-emerald-500 to-teal-600" },
                  ].map((bounty, index) => (
                    <div
                      key={index}
                      className="relative p-4 rounded-xl backdrop-blur-2xl bg-slate-900/70 border-2 border-white/10 hover:border-emerald-400/50 transition-all shadow-lg"
                      data-testid={`won-bounty-${index}`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-xl" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${bounty.gradient} flex items-center justify-center`}>
                            <Award className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-white">{bounty.brand}</h4>
                            <p className="text-xs text-slate-400">{bounty.views} views</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-emerald-400">{bounty.earnings}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Earnings Summary */}
                <div className="relative mt-4 p-4 rounded-xl backdrop-blur-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border-2 border-emerald-400/30 shadow-lg">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-xl" />
                  <div className="relative flex items-center justify-between">
                    <span className="text-slate-200 font-semibold">Total Earnings</span>
                    <span className="text-2xl font-bold text-emerald-400">$8,500</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
