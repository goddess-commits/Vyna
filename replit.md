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