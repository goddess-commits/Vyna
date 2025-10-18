import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Cpu, Dna, Network, Zap, ChevronRight, CircuitBoard } from "lucide-react";

export default function BiotechDemo() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll();
  
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.9]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-hidden relative">
      {/* Animated Background Grid */}
      <div className="fixed inset-0 opacity-20">
        <div className="absolute inset-0" 
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            transition={{
              duration: 20 + Math.random() * 20,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Interactive Cursor Glow */}
      <motion.div
        className="fixed w-96 h-96 rounded-full pointer-events-none mix-blend-screen"
        style={{
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)",
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
      />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-slate-950/50 border-b border-blue-500/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <button 
              className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
              data-testid="link-back-home"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Vyna
            </button>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/demo/vyna-concept">
              <button 
                className="text-sm text-slate-400 hover:text-blue-400 transition-colors"
                data-testid="link-vyna-concept"
              >
                Vyna Concept →
              </button>
            </Link>
            <div className="text-sm font-mono text-slate-400">BIOCOMPUTER DEMO</div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section 
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex items-center justify-center px-6"
      >
        <div className="max-w-6xl mx-auto text-center relative z-10">
          {/* 3D-like Floating Icon */}
          <motion.div
            initial={{ y: 0, rotateY: 0 }}
            animate={{ 
              y: [-10, 10, -10],
              rotateY: [0, 180, 360],
            }}
            transition={{
              y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
              rotateY: { duration: 8, repeat: Infinity, ease: "linear" },
            }}
            className="inline-block mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/30 blur-3xl rounded-full" />
              <CircuitBoard className="w-24 h-24 text-blue-400 relative" />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-7xl md:text-8xl font-bold mb-6 tracking-tight"
          >
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Biocomputer
            </span>
            <br />
            <span className="text-white">Intelligence</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Harnessing the power of biological computing for next-generation
            <br className="hidden md:block" />
            artificial intelligence and data processing systems
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button 
              className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
              data-testid="button-explore-demo"
            >
              <span className="flex items-center gap-2">
                Explore Technology
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            <button 
              className="px-8 py-4 border border-blue-500/30 rounded-full font-semibold hover:bg-blue-500/10 transition-all duration-300 backdrop-blur-sm"
              data-testid="button-learn-more"
            >
              Learn More
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 border-2 border-blue-500/50 rounded-full flex items-start justify-center p-2"
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-blue-400 rounded-full"
            />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Features Grid */}
      <section className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Core Capabilities
              </span>
            </h2>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Advanced biological computing systems designed for the future
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Cpu,
                title: "Neural Processing",
                description: "Biomimetic computing with parallel neural pathways for exponential performance gains",
                color: "from-blue-500 to-cyan-500",
              },
              {
                icon: Dna,
                title: "DNA Storage",
                description: "Ultra-dense data storage using synthetic DNA sequences with petabyte capacity",
                color: "from-cyan-500 to-teal-500",
              },
              {
                icon: Network,
                title: "Organic Networks",
                description: "Self-organizing biological networks that adapt and evolve with your data",
                color: "from-teal-500 to-emerald-500",
              },
              {
                icon: Zap,
                title: "Quantum Integration",
                description: "Hybrid quantum-biological systems for unprecedented computational power",
                color: "from-emerald-500 to-blue-500",
              },
              {
                icon: CircuitBoard,
                title: "Bio-Silicon Interface",
                description: "Seamless integration between biological and traditional computing systems",
                color: "from-blue-500 to-purple-500",
              },
              {
                icon: Cpu,
                title: "Adaptive Learning",
                description: "Living systems that continuously learn and optimize performance in real-time",
                color: "from-purple-500 to-pink-500",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
                className="group relative"
                data-testid={`card-feature-${index}`}
              >
                <div className="relative h-full p-8 rounded-2xl backdrop-blur-xl bg-slate-900/50 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300">
                  {/* Gradient Glow on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />
                  
                  <div className={`relative inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} mb-6`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-blue-400 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Animated Corner Border */}
                  <motion.div
                    className="absolute bottom-0 right-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500"
                    whileHover={{ width: "100%" }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Visualization Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl md:text-6xl font-bold mb-6">
                Real-Time
                <br />
                <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  Bio-Analytics
                </span>
              </h2>
              <p className="text-xl text-slate-400 mb-8 leading-relaxed">
                Monitor and analyze biological computing processes with precision accuracy and instant insights
              </p>
              <div className="space-y-4">
                {[
                  { label: "Processing Speed", value: "99.8%", color: "bg-blue-500" },
                  { label: "System Efficiency", value: "94.2%", color: "bg-cyan-500" },
                  { label: "Neural Coherence", value: "87.5%", color: "bg-teal-500" },
                ].map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">{metric.label}</span>
                      <span className="font-mono text-blue-400">{metric.value}</span>
                    </div>
                    <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden backdrop-blur-sm">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: metric.value }}
                        transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                        viewport={{ once: true }}
                        className={`h-full ${metric.color} rounded-full relative`}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse" />
                      </motion.div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative"
            >
              {/* Animated Visualization */}
              <div className="relative aspect-square">
                {/* Rotating Rings */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 border-2 border-blue-500/20 rounded-full"
                    style={{ margin: `${i * 40}px` }}
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 20 + i * 10,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                ))}
                
                {/* Center Pulse */}
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full blur-2xl opacity-50" />
                </motion.div>

                {/* Data Points */}
                {[...Array(8)].map((_, i) => {
                  const angle = (i * 360) / 8;
                  const radius = 150;
                  const x = radius * Math.cos((angle * Math.PI) / 180);
                  const y = radius * Math.sin((angle * Math.PI) / 180);
                  
                  return (
                    <motion.div
                      key={i}
                      className="absolute top-1/2 left-1/2 w-4 h-4 bg-blue-400 rounded-full"
                      style={{
                        x: x,
                        y: y,
                      }}
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [0.5, 1, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.25,
                      }}
                    />
                  );
                })}
              </div>
            </motion.div>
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
          <div className="relative p-16 rounded-3xl backdrop-blur-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              Ready to Transform
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Your Computing?
              </span>
            </h2>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              Join the biocomputing revolution and unlock unprecedented performance
            </p>
            <button 
              className="px-10 py-5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full text-lg font-semibold hover:shadow-2xl hover:shadow-blue-500/50 transition-all duration-300 hover:scale-105"
              data-testid="button-get-started"
            >
              Get Started Today
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-blue-500/20">
        <div className="max-w-7xl mx-auto text-center text-slate-400">
          <p className="font-mono text-sm">
            BIOCOMPUTER DEMO © 2025 - Design Inspiration by QClay
          </p>
        </div>
      </footer>
    </div>
  );
}
