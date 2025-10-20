# Vyna: AI UGC Ads Platform

## Overview

Vyna is a full-stack social media feed application designed to help brands enhance customer conversion through AI-powered User-Generated Content (UGC) ads, facilitated by engaging bounty campaigns. Built with React, Express, and PostgreSQL, the platform features a minimalist modern glass morphism design with ultra-transparent effects, animated backgrounds, and smooth interactions, offering a premium aesthetic for biotech/futuristic applications.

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

**Recommended Tech Stack**:
- **Primary Video AI**: Google Veo 3 Fast ($0.10/sec video-only, $0.15/sec with audio) - best price-to-quality ratio
- **Image Generation**: Seedream 4 via Kie.ai ($0.0175/image) for thumbnails and storyboards
- **Backup Options**: MiniMax Wan 2.5 (~$0.30/5sec), Sora 2 ($0.10-$0.15/sec)
- **Free Alternatives**: Hugging Face Inference API (Stable Diffusion, FLUX.1), Together AI (3 months unlimited FLUX.1), Replicate ($5 free credits)

**Database Schema Extensions**:
- `videoProjects` table: Stores video generation requests, AI model settings, status, cost tracking
- `userCredits` table: Credit balance system for cost management and monetization

**Key Features**:
1. Multi-model AI selector (Veo 3 Fast, Wan 2.5, Sora 2)
2. Real-time cost estimator with live pricing
3. Prompt editor with AI suggestions
4. Duration/resolution controls (720p, 1080p)
5. Audio generation toggle
6. Credit balance display and management
7. Video generation history/library
8. Download and sharing capabilities

**Cost Structure**:
- **Light Usage**: 10 videos/month × 10 sec = $10.00
- **Medium Usage**: 50 videos/month × 10 sec = $50.00
- **Heavy Usage**: 200 videos/month × 10 sec = $200.00

**Monetization Strategy**:
- Free tier: $5 credits (50 seconds of video)
- Creator tier: $20/month (200 seconds)
- Pro tier: $50/month (500 seconds + priority)
- Enterprise: Custom pricing
- Profit margin: 50% (charge $0.20/sec, cost $0.10/sec)

**Implementation Phases**:
1. **Week 1**: Database schema extension, Google Cloud setup, Veo 3 Fast API integration, credit management
2. **Week 2**: Studio UI with glass morphism design, prompt editor, model selector, real-time cost estimation
3. **Week 3**: Video history/library, download/sharing, prompt templates, admin analytics
4. **Week 4**: Webhook notifications, caching, batch generation, performance optimization

**API Integration Notes**:
- Use Replit's secret management for API keys
- Implement background job queue for video processing
- Store generated videos in Replit Object Storage
- Set up webhooks for async generation status updates