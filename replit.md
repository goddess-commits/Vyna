# Vyna: AI UGC Ads Platform

## Overview

Vyna is a full-stack social media feed application designed to help brands enhance customer conversion through AI-powered User-Generated Content (UGC) ads, facilitated by engaging bounty campaigns. Built with React, Express, and PostgreSQL, the platform features a minimalist modern glass morphism design with ultra-transparent effects, animated backgrounds, and smooth interactions, offering a premium aesthetic for biotech/futuristic applications. The business vision is to provide an AI-driven platform for creating high-quality, engaging UGC ads, tapping into the growing market for influencer marketing and automated content creation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The application features a minimalist modern glass morphism design with ultra-transparent effects (40% opacity backgrounds), blur effects, subtle white borders (10% opacity), and rounded corners (20-24px border radius). It incorporates a WCAG AA-compliant color palette with violet and cyan as primary and accent colors, and a slate scale for neutrals. Typography uses Space Grotesk for headings and Inter for body text. Animated elements include subtle background orbs and smooth transitions with Framer Motion. Performance is optimized with GPU acceleration, CSS containment, and mobile-specific adjustments, including reduced motion support for accessibility. Consistent application of `backdrop-blur-2xl`, layered translucent gradients, and enhanced shadow effects are used across all components.

### Technical Implementations
- **Frontend**: React with TypeScript, Wouter for routing, TanStack Query for state management, shadcn/ui (built on Radix UI) for components, Tailwind CSS for styling, and Vite for building.
- **Backend**: Express.js with TypeScript, Drizzle ORM for database interactions, and RESTful API design.
- **Data Storage**: PostgreSQL with Drizzle Kit for migrations and Zod for validation.
- **AI Integration**: Multi-provider AI video generation using Fal.ai as a unified API gateway (accessing CogVideoX-5B, Pika v2.2, Kling 2.1 Standard) and Tavus for AI spokesperson videos. AI image generation utilizes Hugging Face API (Stable Diffusion XL, FLUX.1-schnell).
- **Video Generation Workflow**: Implements async queue-based generation with client-side polling for non-blocking operations, configurable video duration (8-15 seconds), and real-time progress tracking.
- **Submission System**: Features a per-user submission credits system (10 free/month globally) enforced across all bounties, with a one-click submission flow and real-time credit tracking.
- **Data Management**: Transitioned from demo data to live production-ready database with view tracking for bounties, platform-wide stats API (total rewards, active creators, campaigns, views), and global/bounty-specific leaderboards.
- **Studio Integration**: The AI studio is embedded as a reusable component within the bounty participation flow, accessible via a "Studio" tab on fullscreen bounty cards.
- **Notification Preferences**: User-level notification management system with email notifications, deadline reminders (1/3/7 days before), submission updates, new bounty alerts, and category-based filtering. Preferences are stored per user and validated with Zod schemas.

### Feature Specifications
- **Comprehensive Glass Morphism**: Applied consistently across dashboards, cards, leaderboards, navigation, and modals.
- **Navigation Header**: Persistent top navigation with glass morphism, brand section, view toggle (Grid/Feed), "Create Bounty" button, and responsive design.
- **Accessibility**: WCAG AA contrast compliance, focus-visible outlines, reduced motion support, and touch target optimizations.
- **Performance Optimizations**: GPU acceleration, CSS containment, optimized blur, 3D transforms, Framer Motion configuration, memoized calculations, and mobile-specific optimizations.
- **Batch Generation**: Supports generating up to 5 videos simultaneously with a batch mode toggle, UI for prompt management, and "Generate All" functionality.
- **Platform Export Presets**: Optimized aspect ratios for social platforms (YouTube 16:9, TikTok/Instagram 9:16, Square 1:1) with a visual platform selector.
- **Toast Notification System**: Provides comprehensive notifications for video/image completion, failures, low credits, and download confirmations.
- **Settings Page**: Dedicated settings interface at `/settings` route (protected) with notification preferences management, error handling, loading states, and glass morphism design system consistency.

## External Dependencies

- **Database & ORM**: `@neondatabase/serverless`, `drizzle-orm`.
- **AI Services**: Fal.ai (for unified access to CogVideoX-5B, Pika v2.2, Kling 2.1 Standard), Tavus (for AI avatars), Hugging Face API (for image generation).
- **State Management**: `@tanstack/react-query`.
- **Routing**: `wouter`.
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `framer-motion`, `class-variance-authority`, `clsx`, shadcn/ui.
- **Build & Dev Tools**: `vite`, `typescript`, `esbuild`.
- **Form & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`, `drizzle-zod`.