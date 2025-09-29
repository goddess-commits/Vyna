export default function DesignPreview() {
  return (
    <div className="min-h-screen">
      {/* Custom Styles */}
      <style>{`
        :root {
          --vyna-primary: hsl(259, 94%, 51%);
          --vyna-primary-dark: hsl(259, 94%, 41%);
          --vyna-primary-light: hsl(259, 94%, 61%);
          --vyna-cyan: hsl(191, 100%, 56%);
          --vyna-orange: hsl(25, 95%, 53%);
          --vyna-bg: hsl(240, 6%, 97%);
          --vyna-surface: hsl(240, 5%, 94%);
          --vyna-text: hsl(240, 9%, 9%);
          --vyna-text-secondary: hsl(240, 5%, 41%);
          --vyna-text-muted: hsl(240, 4%, 64%);
          --vyna-border: hsl(240, 5%, 84%);
          --vyna-success: hsl(142, 76%, 36%);
          --vyna-warning: hsl(38, 92%, 50%);
          --vyna-error: hsl(0, 72%, 51%);
          --vyna-info: hsl(217, 91%, 60%);
        }
        
        .vyna-gradient {
          background: linear-gradient(135deg, var(--vyna-primary) 0%, var(--vyna-cyan) 100%);
        }
        
        .vyna-gradient-border {
          background: linear-gradient(135deg, var(--vyna-primary) 0%, var(--vyna-cyan) 100%);
          padding: 2px;
          border-radius: 12px;
        }
        
        .vyna-gradient-border > * {
          background: white;
          border-radius: 10px;
        }
        
        .vyna-shadow {
          box-shadow: 0 4px 6px rgba(159, 122, 234, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08);
        }
        
        .vyna-shadow-strong {
          box-shadow: 0 20px 25px rgba(159, 122, 234, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04);
        }
        
        .vyna-btn-primary {
          background: var(--vyna-primary);
          color: white;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s ease;
          border: none;
          cursor: pointer;
        }
        
        .vyna-btn-primary:hover {
          background: var(--vyna-primary-dark);
          transform: translateY(-1px);
          box-shadow: 0 10px 20px rgba(159, 122, 234, 0.2);
        }
        
        .vyna-btn-secondary {
          background: transparent;
          color: var(--vyna-primary);
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          transition: all 0.3s ease;
          border: 2px solid var(--vyna-primary);
          cursor: pointer;
        }
        
        .vyna-btn-secondary:hover {
          background: var(--vyna-primary);
          color: white;
          transform: translateY(-1px);
        }
        
        .vyna-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 4px 6px rgba(159, 122, 234, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08);
          border: 1px solid var(--vyna-border);
          transition: all 0.3s ease;
        }
        
        .vyna-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 25px rgba(159, 122, 234, 0.15), 0 10px 10px rgba(0, 0, 0, 0.04);
        }
        
        .neural-pattern {
          background-image: 
            radial-gradient(circle at 25% 25%, rgba(159, 122, 234, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(0, 206, 209, 0.1) 0%, transparent 50%);
          background-size: 100px 100px, 150px 150px;
          animation: float 6s ease-in-out infinite;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite alternate;
        }
        
        @keyframes pulse-glow {
          from { box-shadow: 0 0 20px rgba(159, 122, 234, 0.4); }
          to { box-shadow: 0 0 30px rgba(159, 122, 234, 0.8), 0 0 40px rgba(0, 206, 209, 0.4); }
        }
      `}</style>
      
      <div style={{ background: 'var(--vyna-bg)', color: 'var(--vyna-text)' }}>
        {/* Header */}
        <header className="neural-pattern py-16 px-6">
          <div className="max-w-6xl mx-auto text-center">
            <div className="inline-block vyna-gradient text-white px-6 py-2 rounded-full text-sm font-semibold mb-6 pulse-glow">
              ✨ VYNA Design System Preview
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Grow customer conversion<br />
              with <span className="vyna-gradient bg-clip-text text-transparent">AI UGC ads</span>
            </h1>
            <p className="text-xl mb-8 max-w-3xl mx-auto" style={{ color: 'var(--vyna-text-secondary)' }}>
              Modern design system that combines cutting-edge AI aesthetics with professional credibility
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="vyna-btn-primary">Get Started with Vyna</button>
              <button className="vyna-btn-secondary">View Documentation</button>
            </div>
          </div>
        </header>

        {/* Color Palette Section */}
        <section className="py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-12 text-center">Color Palette</h2>
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {/* Primary Colors */}
              <div className="vyna-card">
                <h3 className="text-xl font-semibold mb-4">Primary Colors</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-primary)' }}></div>
                    <div>
                      <div className="font-medium">Primary</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(259, 94%, 51%)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-primary-dark)' }}></div>
                    <div>
                      <div className="font-medium">Primary Dark</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(259, 94%, 41%)</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Secondary Colors */}
              <div className="vyna-card">
                <h3 className="text-xl font-semibold mb-4">Secondary Colors</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-cyan)' }}></div>
                    <div>
                      <div className="font-medium">Electric Cyan</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(191, 100%, 56%)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-orange)' }}></div>
                    <div>
                      <div className="font-medium">Neural Orange</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(25, 95%, 53%)</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Semantic Colors */}
              <div className="vyna-card">
                <h3 className="text-xl font-semibold mb-4">Semantic Colors</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-success)' }}></div>
                    <div>
                      <div className="font-medium">Success</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(142, 76%, 36%)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg" style={{ background: 'var(--vyna-warning)' }}></div>
                    <div>
                      <div className="font-medium">Warning</div>
                      <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>hsl(38, 92%, 50%)</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Typography Section */}
        <section className="py-16 px-6" style={{ background: 'white' }}>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-12 text-center">Typography Hierarchy</h2>
            <div className="space-y-8">
              <div>
                <div className="text-5xl font-bold mb-2">Display Heading</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>48px/52px, Bold (800) - Hero headlines</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">H1 Heading</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>36px/40px, Bold (700) - Page titles</div>
              </div>
              <div>
                <div className="text-3xl font-semibold mb-2">H2 Section Header</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>30px/36px, SemiBold (600)</div>
              </div>
              <div>
                <div className="text-xl font-medium mb-2">H4 Component Title</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>20px/28px, Medium (500)</div>
              </div>
              <div>
                <div className="text-base mb-2">Body text that provides detailed information about features, benefits, and functionality in a clear, readable format.</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>16px/24px, Regular (400) - Default body text</div>
              </div>
              <div>
                <div className="text-sm mb-2" style={{ color: 'var(--vyna-text-secondary)' }}>Secondary body text for supporting information</div>
                <div className="text-sm" style={{ color: 'var(--vyna-text-muted)' }}>14px/20px, Regular (400)</div>
              </div>
            </div>
          </div>
        </section>

        {/* Component Showcase */}
        <section className="py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-12 text-center">UI Components</h2>
            
            {/* Buttons */}
            <div className="mb-16">
              <h3 className="text-2xl font-semibold mb-6">Buttons</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <button className="vyna-btn-primary">Primary Button</button>
                <button className="vyna-btn-secondary">Secondary Button</button>
                <button className="vyna-btn-primary" style={{ padding: '8px 16px', fontSize: '14px' }}>Small Button</button>
                <button className="vyna-btn-primary" style={{ padding: '16px 32px', fontSize: '18px' }}>Large Button</button>
              </div>
            </div>

            {/* Cards */}
            <div className="mb-16">
              <h3 className="text-2xl font-semibold mb-6">Cards & Surfaces</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="vyna-card">
                  <div className="text-lg font-semibold mb-2">Regular Card</div>
                  <p style={{ color: 'var(--vyna-text-secondary)' }}>Standard card with hover effects and subtle shadows.</p>
                  <button className="vyna-btn-primary mt-4" style={{ padding: '8px 16px', fontSize: '14px' }}>Learn More</button>
                </div>
                
                <div className="vyna-gradient-border">
                  <div className="vyna-card" style={{ margin: 0, boxShadow: 'none', border: 'none' }}>
                    <div className="text-lg font-semibold mb-2">Premium Card</div>
                    <p style={{ color: 'var(--vyna-text-secondary)' }}>Featured card with gradient border for premium content.</p>
                    <button className="vyna-btn-primary mt-4" style={{ padding: '8px 16px', fontSize: '14px' }}>Get Premium</button>
                  </div>
                </div>
                
                <div className="vyna-card vyna-shadow-strong">
                  <div className="text-lg font-semibold mb-2">Elevated Card</div>
                  <p style={{ color: 'var(--vyna-text-secondary)' }}>Card with stronger shadow for important content.</p>
                  <button className="vyna-btn-secondary mt-4" style={{ padding: '8px 16px', fontSize: '14px' }}>Explore</button>
                </div>
              </div>
            </div>

            {/* Status Indicators */}
            <div className="mb-16">
              <h3 className="text-2xl font-semibold mb-6">Status & Alerts</h3>
              <div className="space-y-4 max-w-3xl">
                <div style={{ background: 'rgba(142, 76, 36, 0.1)', borderLeft: '4px solid var(--vyna-success)', padding: '16px', borderRadius: '8px' }}>
                  <div className="font-semibold" style={{ color: 'var(--vyna-success)' }}>Success</div>
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>Your AI UGC campaign has been successfully launched!</div>
                </div>
                <div style={{ background: 'rgba(38, 92, 50, 0.1)', borderLeft: '4px solid var(--vyna-warning)', padding: '16px', borderRadius: '8px' }}>
                  <div className="font-semibold" style={{ color: 'var(--vyna-warning)' }}>Warning</div>
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>Campaign budget is 80% depleted. Consider increasing allocation.</div>
                </div>
                <div style={{ background: 'rgba(0, 72, 51, 0.1)', borderLeft: '4px solid var(--vyna-info)', padding: '16px', borderRadius: '8px' }}>
                  <div className="font-semibold" style={{ color: 'var(--vyna-info)' }}>Information</div>
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>New AI features are available in your dashboard.</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mock Dashboard Interface */}
        <section className="py-16 px-6" style={{ background: 'white' }}>
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold mb-12 text-center">Vyna Dashboard Preview</h2>
            
            {/* Mock Navigation */}
            <div className="vyna-card mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="vyna-gradient text-white px-4 py-2 rounded-lg font-bold text-xl">Vyna</div>
                  <nav className="hidden md:flex gap-6">
                    <a href="#" className="font-medium" style={{ color: 'var(--vyna-primary)' }}>Dashboard</a>
                    <a href="#" style={{ color: 'var(--vyna-text-secondary)' }}>Campaigns</a>
                    <a href="#" style={{ color: 'var(--vyna-text-secondary)' }}>Analytics</a>
                    <a href="#" style={{ color: 'var(--vyna-text-secondary)' }}>Library</a>
                  </nav>
                </div>
                <div className="flex items-center gap-3">
                  <div style={{ background: 'var(--vyna-surface)', padding: '8px 12px', borderRadius: '6px', color: 'var(--vyna-text-secondary)' }}>🔔</div>
                  <div style={{ background: 'var(--vyna-primary)', color: 'white', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>JD</div>
                </div>
              </div>
            </div>

            {/* Mock Dashboard Content */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Stats Cards */}
              <div className="vyna-card">
                <div className="flex items-center justify-between mb-3">
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>Total Conversions</div>
                  <div style={{ background: 'rgba(142, 76, 36, 0.1)', color: 'var(--vyna-success)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>+23.5%</div>
                </div>
                <div className="text-3xl font-bold">12,847</div>
                <div className="text-sm mt-1" style={{ color: 'var(--vyna-text-muted)' }}>vs last month</div>
              </div>

              <div className="vyna-card">
                <div className="flex items-center justify-between mb-3">
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>AI Ads Generated</div>
                  <div style={{ background: 'rgba(0, 206, 209, 0.1)', color: 'var(--vyna-cyan)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>+156</div>
                </div>
                <div className="text-3xl font-bold">2,394</div>
                <div className="text-sm mt-1" style={{ color: 'var(--vyna-text-muted)' }}>this month</div>
              </div>

              <div className="vyna-card">
                <div className="flex items-center justify-between mb-3">
                  <div style={{ color: 'var(--vyna-text-secondary)' }}>Revenue Impact</div>
                  <div style={{ background: 'rgba(159, 122, 234, 0.1)', color: 'var(--vyna-primary)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>+$47.2K</div>
                </div>
                <div className="text-3xl font-bold">$284,592</div>
                <div className="text-sm mt-1" style={{ color: 'var(--vyna-text-muted)' }}>attributed revenue</div>
              </div>
            </div>

            {/* Mock AI Ad Generator */}
            <div className="vyna-gradient-border mt-8">
              <div className="vyna-card" style={{ margin: 0, boxShadow: 'none', border: 'none' }}>
                <div className="text-center">
                  <div className="text-2xl font-bold mb-4">✨ AI UGC Generator</div>
                  <p style={{ color: 'var(--vyna-text-secondary)', marginBottom: '24px' }}>Transform your product into engaging user-generated content ads</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <input 
                      className="px-4 py-3 border-2 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200" 
                      placeholder="Describe your product..." 
                      style={{ maxWidth: '300px', borderColor: 'var(--vyna-border)' }} 
                    />
                    <button className="vyna-btn-primary pulse-glow">Generate AI Ad</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-6 neural-pattern">
          <div className="max-w-6xl mx-auto text-center">
            <div className="vyna-gradient text-white px-4 py-2 rounded-lg font-bold text-xl inline-block mb-4">Vyna</div>
            <div style={{ color: 'var(--vyna-text-secondary)' }}>Modern design system for AI-powered marketing platforms</div>
            <div className="mt-4 text-sm" style={{ color: 'var(--vyna-text-muted)' }}>Preview created with Vyna Design System</div>
          </div>
        </footer>
      </div>
    </div>
  );
}