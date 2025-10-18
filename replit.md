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
- **Comprehensive Glass Morphism**: Premium frosted glass aesthetic with `backdrop-blur-2xl` (or `backdrop-blur-xl` for smaller elements), border-2 with white/10% or colored variants, layered translucent gradients (white/5% or white/10% overlays), and enhanced shadow effects (shadow-xl, shadow-2xl) across all components.
  - **Navigation Headers**: Top and bottom navigation use backdrop-blur-2xl, bg-background/90, border-2 white/10%, gradient overlays (primary/accent 5%), shadow-xl
  - **FeedCard**: Main container with backdrop-blur-2xl, bg-surface/70%, border-2 white/10%, frosted white/10% overlay; badges with backdrop-blur-xl and border-2; delete menu and alert dialog enhanced
  - **VerticalCard**: All badges (timer, brand) with backdrop-blur-xl, border-2 white/10%; action buttons including START with backdrop-blur-xl, colored borders (border-2); bottom content card with backdrop-blur-2xl, border-2, white/5% overlay
  - **FullscreenCard**: Modal container with backdrop-blur-2xl, border-2 white/10%, white/5% overlay; header and tabs enhanced; stats cards with backdrop-blur-2xl, colored borders, overlays; "How to Participate" section upgraded
  - **AddCardModal**: Modal container with backdrop-blur-2xl, bg-surface/95%, border-2 white/10%, white/5% overlay
- **Navigation Header**: Persistent top navigation with glass morphism, brand section, view toggle (Grid/Feed), accessible "Create Bounty" button, and responsive design for mobile and desktop. Bottom mobile navigation with matching premium glass treatment.
- **Accessibility**: WCAG AA contrast compliance, focus-visible outlines, reduced motion support, and touch target optimizations.
- **Performance Optimizations**: GPU acceleration, CSS containment, optimized blur, 3D transforms, Framer Motion configuration, memoized calculations, and mobile-specific optimizations (disabled background orbs, lighter glass effects, simplified animations).

## External Dependencies

- **Database & ORM**: `@neondatabase/serverless` (PostgreSQL driver), `drizzle-orm`.
- **State Management**: `@tanstack/react-query`.
- **Routing**: `wouter`.
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `framer-motion`, `class-variance-authority`, `clsx`.
- **Build & Dev Tools**: `vite`, `typescript`, `esbuild`, `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`.
- **Form & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`, `drizzle-zod`.