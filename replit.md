# Vyna: AI UGC Ads Platform

## Overview

This is a full-stack social media feed application built with React, Express, and PostgreSQL. Vyna helps brands grow customer conversion with AI-powered UGC (User Generated Content) ads through engaging bounty campaigns. The application features a minimalist modern glass morphism design with ultra-transparent effects, animated backgrounds, and smooth interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### Vyna Design System v1 - Phase 2 Complete (Oct 16, 2025)
- **Change**: Completed Phase 2 component refactoring and navigation implementation
- **Component Updates**:
  - **FeedCard**: Refactored to use design system tokens, improved layout with proper MetaRegion and CTA organization
  - **VerticalCard**: Updated to use design system tokens with enhanced overlay contrast
  - **FullscreenCard**: Refactored with design system tokens and aligned typography
  - **AddCardModal**: Updated with design system tokens, improved form layout and validation flow
- **Hero Section Improvements**:
  - Simplified typewriter animation (loops "Welcome to Vyna" every 5 seconds)
  - Added clear CTAs: "Explore Bounties" and "Create Bounty" buttons
  - Improved spacing using design system tokens
  - Updated description for better clarity
- **Navigation Header** (NEW):
  - **Persistent top navigation** with glass morphism styling
  - **Brand section**: Gradient logo icon + "Vyna" text with gradient styling
  - **View toggle**: Switches between Grid and Feed views with proper ARIA labels (`aria-label`, `aria-pressed`)
  - **Create Bounty button**: Desktop-only, gradient primary styling
  - **Accessibility**: Full screen reader support with proper ARIA attributes
  - **Responsive**: Adapts for mobile (icon-only) and desktop (with text labels)
- **Layout Updates**:
  - Added 64px top padding to vertical view for header clearance
  - Added 96px top padding to grid view for header spacing
  - Simplified bottom nav to mobile-only with centered Add Bounty button
- **Critical Bug Fix**: Resolved missing `border` utility when using `border-border` color token - now all borders render correctly
- **Result**: Phase 2 complete and architect-approved. All components use design system tokens, navigation is accessible, and UI is production-ready.

### Vyna Design System v1 - Phase 1 Implementation (Oct 16, 2025)
- **Change**: Complete design system foundation overhaul with comprehensive token system
- **Elevation System**: Implemented three-tier elevation model
  - **Base**: Main app background with high-contrast foreground
  - **Surface**: Cards and elevated content with proper contrast
  - **Glass**: Semi-transparent overlays with improved readability (60% opacity light, 70% dark)
- **Color Tokens**: 
  - WCAG-compliant semantic colors (primary, accent, destructive, success, warning)
  - Proper hover states for all interactive elements
  - Full dark mode parity with matching contrast ratios
- **Typography System**:
  - Inter for body text (weights: 400/500/600/700)
  - Space Grotesk for display/headings (weights: 500/600/700)
  - Defined type scale from h1-h6 with proper line heights
  - Letter spacing optimized for readability
- **Spacing Scale**: Standardized spacing tokens (4/8/12/16/24/32/48/64px) for consistent rhythm
- **Shadow System**: Six-level elevation scale (xs/sm/md/lg/xl/2xl) with violet-tinted shadows
- **Motion Guidelines**:
  - Four duration levels (fast/normal/slow/slower: 150ms/250ms/350ms/500ms)
  - Four easing functions (in/out/in-out/spring)
  - Comprehensive reduced-motion support with automatic animation disabling
- **Background Orbs**: Significantly reduced intensity
  - Opacity reduced from 0.2 to 0.08 for subtlety
  - Blur increased from 60px to 80px for softer effect
  - Animation slowed from 30s to 40s for calmer movement
  - Completely disabled on mobile for performance
- **Accessibility Improvements**:
  - Focus-visible outlines on all interactive elements
  - Reduced motion preferences respected across all animations
  - High-contrast text utilities for improved readability
  - Touch target optimizations for mobile devices
- **Result**: Solid foundation ready for Phase 2 component refactoring. Architect-approved design system with proper tokens, accessibility, and visual consistency.

### Hero Section Gradient Text (Oct 14, 2025)
- **Change**: Removed solid purple background box from hero heading, replaced with gradient text effect
- **Design**: 
  - Large, bold gradient text (violet → purple → cyan) using design system colors
  - Typography scales responsively from 48px to 72px (text-5xl/6xl/7xl)
  - Subtle violet glow shadow for depth
  - Uses Space Grotesk font (bold, 700 weight) per design system
- **Result**: Clean, modern hero that integrates seamlessly with glass morphism aesthetic while maintaining strong visual hierarchy

### WCAG AA Contrast Compliance (Oct 14, 2025)
- **Issue**: Multiple components had insufficient color contrast (1.1:1 ratio) failing WCAG AA accessibility standards
- **Root Cause**: Using `text-foreground` and `text-muted-foreground` on semi-transparent glass backgrounds created poor contrast
- **Solution**:
  - **Feed Cards**: Updated title to `text-slate-900 dark:text-white` (17.85:1), description to `text-slate-700 dark:text-slate-300` (10.35:1)
  - **Fullscreen Modal**: Updated title to `text-slate-900 dark:text-white` (17.85:1), brand/points to `text-slate-700 dark:text-slate-300` (10.35:1), description to `text-slate-800 dark:text-slate-200` (14.63:1)
  - **Create Modal**: Updated heading to `text-slate-900 dark:text-white` (17.85:1)
  - **Vertical Card**: Added `bg-black/60` pill background to START button text (21:1 ratio)
- **Result**: All text elements now meet or exceed WCAG AA requirements (4.5:1 for normal text, 3:1 for large text) while preserving glass morphism aesthetic and visual hierarchy

### Mobile & Tablet Scrolling Fix (Oct 14, 2025)
- **Issue**: On mobile and tablet devices, users couldn't scroll to see the bottom navigation with the Start Bounty button - it was completely invisible
- **Root Cause**: HTML/body had height constraints (`html { height: 100% }` and `body { min-height: 100% }`) that prevented content from extending beyond viewport height
- **Solution**: 
  - Removed height constraints from html and body elements in CSS
  - Removed `min-h-screen` from parent div in landscape mode (kept for vertical mode)
  - Added `pb-36` (144px) bottom padding to main content area
  - Added `mb-8` (32px) margin to grid container
- **Result**: Content can now extend beyond viewport, enabling smooth scrolling on all devices. Bottom navigation is fully visible and accessible.

## Design System

### Glass Morphism Aesthetic
- **Visual Style**: Ultra-transparent glass effects with 40% opacity backgrounds
- **Backdrop Effects**: Blur effects for depth and modern feel
- **Border Accents**: Subtle white borders at 10% opacity for definition
- **Rounded Corners**: 20-24px border radius for soft, modern appearance

### Color Palette
- **Primary**: Violet (#8B5CF6) - Used for CTAs, active states, gradients
- **Accent**: Cyan (#06B6D4) - Used for secondary accents and gradients
- **Neutral**: Slate color scale for backgrounds and text
- **Gradients**: 
  - Primary gradient: Violet to Cyan for main actions
  - Accent gradient: Violet/Cyan combinations for visual interest

### Typography
- **Headings**: Space Grotesk (bold, modern, geometric)
- **Body Text**: Inter (clean, highly readable)
- **Font Weights**: 
  - Headings: 700 (bold)
  - Body: 400 (regular), 600 (semibold)

### Animated Elements
- **Background Orbs**: Three floating gradient orbs that slowly animate for visual depth
- **Transitions**: Smooth 300-400ms transitions with custom easing curves
- **Hover Effects**: Scale and opacity changes on interactive elements
- **Modal Animations**: Scale and fade animations for modals and overlays

### Component Styling Patterns
- **Glass Cards**: `backdrop-blur-xl bg-white/40 dark:bg-slate-900/40 border border-white/10`
- **Primary Buttons**: Violet gradient with white text and hover opacity
- **Secondary Buttons**: Glass effect with hover background
- **Inputs**: Glass containers with subtle borders
- **Modals**: Large glass containers with heavy backdrop blur

### Performance Optimizations
The application includes comprehensive performance optimizations for smooth scrolling across all views:

#### CSS Performance
- **GPU Acceleration**: `transform: translateZ(0)` on glass effects and animated elements
- **CSS Containment**: `contain: layout style paint` on animated orbs container
- **Optimized Blur**: Reduced animated orb blur from 100px to 60px, opacity from 0.3 to 0.2
- **3D Transforms**: Using `translate3d` instead of `translate` for hardware acceleration

#### Animation Optimizations
- **Framer Motion**: Configured with `type: "tween"` for better performance
- **Memoized Calculations**: Timer updates in vertical card use `useMemo` to prevent unnecessary re-renders
- **Efficient Transitions**: 300-400ms transitions with optimized easing curves

#### Mobile-Specific Optimizations (≤768px)
- **Disabled Background Orbs**: Completely hidden on mobile with `display: none !important`
- **Lighter Glass Effects**: Reduced blur from 20px to 12px, saturate from 180% to 150%
- **Simplified Animations**: 
  - Opacity-only transitions (no y-transform)
  - Faster duration (0.2s vs 0.5s)
  - No stagger delays for instant responsiveness
- **Touch Optimizations**:
  - `-webkit-overflow-scrolling: touch` for iOS momentum scrolling
  - `overscroll-behavior-y: contain` to prevent bounce
  - Disabled tap highlights with `-webkit-tap-highlight-color: transparent`
- **Lighter Backdrop Blur**: Reduced to 10px on mobile for better performance

#### Desktop Optimizations (>768px)
- **Visible Orbs**: Lighter effects with blur(60px) and opacity(0.2)
- **Full Animations**: Complete y-transform animations with stagger delays
- **Enhanced Glass**: Full blur(20px) saturate(180%) for premium look

#### Accessibility & Performance
- **Reduced Motion Support**: `@media (prefers-reduced-motion: reduce)` queries that:
  - Disable animated orb movements
  - Reduce blur effects (30px for orbs, 8px for glass)
  - Remove hover transform effects
  - Switch from smooth to instant scroll behavior
- **Smooth Scrolling**: Enhanced with `scroll-behavior: smooth` and performance optimizations

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and better development experience
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Animations**: Framer Motion for smooth page transitions and micro-interactions
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **API Design**: RESTful endpoints for CRUD operations on card resources
- **Error Handling**: Centralized error handling middleware for consistent API responses
- **Development**: Hot reloading with Vite integration for seamless full-stack development

### Data Storage
- **Database**: PostgreSQL for reliable data persistence
- **Schema**: Single `cards` table with fields for social media post data (title, content, author, image, engagement metrics)
- **Migrations**: Drizzle Kit for database schema migrations and version control
- **Validation**: Zod schemas for runtime type validation on both client and server

### Development Environment
- **Hot Reloading**: Integrated Vite development server with Express for real-time updates
- **TypeScript**: Shared types between client and server for end-to-end type safety
- **Path Aliases**: Configured import aliases for cleaner code organization
- **Linting**: TypeScript compiler for static analysis and error checking

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless driver for database connectivity
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router

### UI and Styling
- **@radix-ui/***: Accessible headless UI components (dialog, dropdown, toast, etc.)
- **tailwindcss**: Utility-first CSS framework
- **framer-motion**: Animation library for React
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Utility for conditional CSS classes

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit integration for development

### Form and Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation and schema definition
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation