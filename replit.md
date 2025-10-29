# Vyna: AI UGC Ads Platform

## Overview

Vyna is a full-stack social media feed application designed to help brands enhance customer conversion through AI-powered User-Generated Content (UGC) ads, facilitated by engaging bounty campaigns. Built with React, Express, and PostgreSQL, the platform features a minimalist modern glass morphism design with ultra-transparent effects, animated backgrounds, and smooth interactions, offering a premium aesthetic for biotech/futuristic applications.

## Recent Changes

**October 29, 2025 - Sprint 3: Multi-Provider AI Video Generation with Fal.ai ✅ COMPLETE**
- ✅ Migrated from single provider to Fal.ai unified API gateway for access to 4 video AI providers
- ✅ Integrated CogVideoX-5B (Hugging Face) - open-source, fast, high-quality text-to-video
- ✅ Integrated Pika v2.2 - creative effects with 720p output (text-to-video, async queue)
- ✅ Integrated Kling 2.1 Standard - cinematic quality with natural motion (text-to-video, async queue)
- ✅ Maintained Tavus avatars - AI spokesperson videos with lip-sync
- ✅ Implemented async queue-based generation with client-side polling (no server blocking)
- ✅ Fixed API endpoint errors (404s) and parameter issues (Tavus max_duration, dynamic imports)
- ✅ Created provider-specific status check functions for unified polling
- ✅ Updated video duration slider from 30-120s → 8-15s (optimized for cost and ad content)
- ✅ Configured FAL_KEY in Replit Secrets
- ✅ Architecture reviewed and approved by architect (all critical issues resolved)
- **Cost**: Variable per provider (~$0.10-0.90 per video, Fal.ai offers free credits for new users)
- **Quality**: 720p-1080p, 16:9 aspect ratio, professional outputs
- Status: **READY FOR TESTING** - All 4 providers fully operational with non-blocking async architecture

**October 28, 2025 - Sprint 2: Enhanced Video Generation Completed**
- ✅ Added configurable video duration (30-120 seconds) with UI slider and real-time preview
- ✅ Implemented real-time progress tracking (0-100%) replacing static "Processing" status
- ✅ Fixed critical bug: Duration now properly sent to Tavus API via `max_duration` field
- ✅ Enhanced status polling with progress estimates (pending=20%, queued=30%, generating=60%, completed=100%)
- ✅ Optimized Tavus replicas API with 1-hour caching (load time: 1500ms → 5ms)
- ✅ Added progress bar UI component in video history showing "Generating... X%"
- ✅ Updated database schema: `progress` field, `duration` default 60s, `withAudio` default 1
- Status: **LIVE** - Video generation now supports custom durations with real-time progress feedback

**October 21, 2025 - Real-Time Data Integration Completed**
- ✅ Transitioned from demo data to live production-ready database
- ✅ Added view tracking to bounties with automatic increment API
- ✅ Implemented platform-wide stats API (total rewards, active creators, campaigns, views)
- ✅ Created global top creators leaderboard with earnings calculations
- ✅ Built bounty-specific leaderboard API with participant details
- ✅ Updated all frontend components to fetch real-time data with auto-polling (10-30s intervals)
- ✅ Added loading states and empty states for better UX
- ✅ Created test data and verified end-to-end functionality
- Status: **LIVE** - Platform now displays real-time stats, leaderboards, and view counts

**October 21, 2025 - Studio Embedded Integration**
- ✅ Restructured studio as an embedded feature within bounty participation flow
- ✅ Created reusable StudioWidget component for flexible embedding
- ✅ Integrated studio into fullscreen bounty card's "Studio" tab
- ✅ Removed studio from main navigation (now accessed via bounty interface)
- ✅ Added "Open in new window" option for expanded studio experience
- ✅ Maintained standalone `/studio` route for external window functionality
- Status: **LIVE** - Studio now embedded within app workflow

**October 21, 2025 - Vyna Ad Creator Sprint 1 MVP Completed**
- ✅ Implemented AI image generation studio at `/studio` route
- ✅ Integrated Hugging Face API for free AI image generation (Stable Diffusion XL, FLUX.1-schnell)
- ✅ Built complete database schema: `imageProjects`, `videoProjects`, `userCredits` tables
- ✅ Created Studio UI with glass morphism design, prompt editor, model selector, and generation history
- ✅ Implemented rate limiting (100 images free tier) and usage tracking
- ✅ Tested and verified end-to-end image generation flow
- Status: **LIVE** - Image generation fully functional with HF_TOKEN configured

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The application features a minimalist modern glass morphism design with ultra-transparent effects (40% opacity backgrounds), blur effects, subtle white borders (10% opacity), and rounded corners (20-24px border radius). It incorporates a WCAG AA-compliant color palette with violet and cyan as primary and accent colors, and a slate scale for neutrals. Typography uses Space Grotesk for headings and Inter for body text. Animated elements include subtle background orbs and smooth transitions with Framer Motion. Performance is optimized with GPU acceleration, CSS containment, and mobile-specific adjustments, including reduced motion support for accessibility.

### Technical Implementations
- **Frontend**: React with TypeScript, Wouter for routing, TanStack Query for state management, shadcn/ui (built on Radix UI) for components, Tailwind CSS for styling, and Vite for building.
- **Backend**: Express.js with TypeScript, Drizzle ORM for database interactions, and RESTful API design.
- **Data Storage**: PostgreSQL with a single `cards` table, managed by Drizzle Kit for migrations and Zod for validation.
- **Development Environment**: Integrated Vite and Express for hot reloading, shared TypeScript types, path aliases, and TypeScript linting.

### Feature Specifications
- **Comprehensive Glass Morphism**: Consistent `backdrop-blur-2xl`, 2px borders, layered translucent gradients, and enhanced shadow effects across all components (dashboard cards, bounty cards, leaderboard, navigation, CTA, modals).
- **Navigation Header**: Persistent top navigation with glass morphism, brand section, view toggle (Grid/Feed), accessible "Create Bounty" button, and responsive design for mobile and desktop.
- **Accessibility**: WCAG AA contrast compliance, focus-visible outlines, reduced motion support, and touch target optimizations.
- **Performance Optimizations**: GPU acceleration, CSS containment, optimized blur, 3D transforms, Framer Motion configuration, memoized calculations, and mobile-specific optimizations (disabled background orbs, lighter glass effects, simplified animations).

## External Dependencies

- **Database & ORM**: `@neondatabase/serverless` (PostgreSQL driver), `drizzle-orm`.
- **State Management**: `@tanstack/react-query`.
- **Routing**: `wouter`.
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `framer-motion`, `class-variance-authority`, `clsx`.
- **Build & Dev Tools**: `vite`, `typescript`, `esbuild`, `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`.
- **Form & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`, `drizzle-zod`.

## Future Plans

### Vyna Ad Creator (AI Video Generation Studio)

**Overview**: Integrated AI-powered video generation studio allowing users to create UGC ads directly within the platform using text-to-video AI models.

**Tech Stack Strategy**:

**PHASE 1: Immediate Prototype (100% Free - No Credit Card Required)**
- **Image Generation**: 
  - Primary: Hugging Face Inference API (Stable Diffusion XL, FLUX.1-dev)
  - Backup: Together AI (3 months unlimited FLUX.1 access)
  - Use Case: Ad thumbnails, storyboards, static image ads
  - Cost: $0 (rate-limited but sufficient for testing)
  
- **Video Generation**:
  - Primary: Tavus API (free tier with AI avatars and lip sync)
  - Alternative: Hugging Face (LTX-Video, AnimateDiff, Stable Video Diffusion)
  - Fallback: Replicate ($5 free credits for 14 days)
  - Use Case: Avatar-based video ads, simple animations
  - Cost: $0 (free tier with limits)

**PHASE 2: Production Deployment (Paid - Best Price-to-Quality)**
- **Primary Video AI**: Google Veo 3 Fast ($0.10/sec video-only, $0.15/sec with audio)
  - Best balance of cost, speed, and quality
  - Official API = reliable uptime
  - 720p/1080p output with native audio
  
- **Image Generation**: Seedream 4 via Kie.ai ($0.0175/image)
  - Cheapest high-quality option
  - 4K resolution support
  - 2-second generation time
  
- **Backup Video Options**: 
  - MiniMax Wan 2.5 (~$0.30/5sec via Novita AI)
  - Sora 2 ($0.10-$0.15/sec via Kie.ai or third-party)
  
- **Hybrid Approach**: Keep Hugging Face as free backup for non-critical generations

**Database Schema Extensions**:
- `videoProjects` table: Stores video generation requests, AI model settings, status, cost tracking
- `userCredits` table: Credit balance system for cost management and monetization

**Key Features**:
1. **Multi-model AI selector** with free and paid options
   - Free tier: Hugging Face (images), Tavus (videos)
   - Paid tier: Veo 3 Fast, Wan 2.5, Sora 2, Seedream 4
2. **Real-time cost estimator** with live pricing (shows $0.00 for free models)
3. **Prompt editor** with AI suggestions and templates
4. **Duration/resolution controls** (720p, 1080p for paid; optimized for free)
5. **Audio generation toggle** (free with Tavus, paid with Veo 3)
6. **Credit balance display** with free tier allowances
7. **Video/image generation history** and library
8. **Download and sharing** capabilities with watermark options
9. **Model comparison** showing free vs. paid quality/speed differences
10. **Batch generation** queue for efficient processing

**Cost Structure (Production with Veo 3 Fast)**:
- **Light Usage**: 10 videos/month × 10 sec = $10.00
- **Medium Usage**: 50 videos/month × 10 sec = $50.00
- **Heavy Usage**: 200 videos/month × 10 sec = $200.00

**Monetization Strategy**:
- **Free Tier**: 
  - Unlimited Hugging Face image generation (rate-limited)
  - 10 Tavus avatar videos/month
  - Watermarked outputs
  - Community support
  
- **Starter Tier ($9.99/month)**:
  - $5 generation credits (50 seconds Veo 3 Fast video)
  - 100 Seedream 4 images
  - Remove watermarks
  - Email support
  
- **Creator Tier ($29.99/month)**:
  - $25 generation credits (250 seconds video)
  - 500 images
  - Priority queue
  - Batch generation
  - Template library access
  
- **Pro Tier ($99.99/month)**:
  - $80 generation credits (800 seconds video)
  - Unlimited images
  - Fastest queue priority
  - API access
  - Custom branding
  - Phone support
  
- **Enterprise**: Custom pricing with volume discounts

**Profit Margins**:
- Video (Veo 3 Fast): Cost $0.10/sec → Charge $0.20/sec = 50% margin
- Images (Seedream 4): Cost $0.0175 → Charge $0.05 = 65% margin
- Free tier users: Lead generation → convert to paid (10-15% conversion rate typical)

**Implementation Phases**:

**SPRINT 1 - MVP (Free Tools Only) - 1 Week**:
1. Database schema: Add `videoProjects`, `imageProjects`, `userCredits` tables
2. Hugging Face Integration: Image generation (Stable Diffusion XL, FLUX.1)
3. Basic Studio UI: Prompt editor, model selector, generation history
4. Free tier management: Rate limiting, usage tracking
5. Deliverable: Working image generation studio with free tools

**SPRINT 2 - Video & Enhanced UI - 1 Week**:
1. Tavus API integration: Avatar-based video generation
2. Enhanced Studio UI: Glass morphism design, real-time previews
3. Template system: Pre-built prompts for common ad types
4. User dashboard: Generation history, favorites, downloads
5. Deliverable: Full free-tier studio with images + videos

**SPRINT 3 - Paid Features Foundation - 1 Week**:
1. Google Cloud setup for Veo 3 Fast
2. Kie.ai integration for Seedream 4
3. Credit system: Balance tracking, deduction logic, top-up flow
4. Tier system: Free, Starter, Creator, Pro feature gates
5. Cost estimator: Real-time pricing calculator
6. Deliverable: Hybrid free/paid model ready

**SPRINT 4 - Production & Polish - 1 Week**:
1. Payment integration (Stripe): Subscription management, credits purchase
2. Advanced features: Batch generation, video editing, remix tools
3. Admin dashboard: Usage analytics, cost tracking, user management
4. Performance optimization: Caching, CDN, background jobs
5. Webhook system: Generation status notifications
6. Deliverable: Production-ready platform

**Technical Implementation Notes**:
- **API Keys**: Store in Replit Secrets (HF_TOKEN, TAVUS_API_KEY, GOOGLE_CLOUD_KEY, KIE_AI_KEY)
- **Background Processing**: Use job queue for async video/image generation
- **Storage**: Replit Object Storage for generated media files
- **Webhooks**: Real-time status updates for long-running generations
- **Fallback Logic**: Auto-switch to backup providers on failures
- **Rate Limiting**: Implement per-user quotas based on tier
- **Watermarking**: Add Vyna branding to free tier outputs (removable for paid)