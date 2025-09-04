# Social Feed Application

## Overview

This is a full-stack social media feed application built with React, Express, and PostgreSQL. The application allows users to view, create, and interact with social media posts (cards) in a modern, responsive interface. It features a clean design with smooth animations and real-time interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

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