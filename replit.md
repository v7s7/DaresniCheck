# TutorConnect - Tutoring Platform

## Overview

TutorConnect is a comprehensive online tutoring marketplace that connects students with qualified tutors. The platform facilitates booking sessions, managing availability, processing payments, and handling reviews. Built as a full-stack web application with a React frontend and Express.js backend, it provides separate dashboards for students, tutors, and administrators while integrating with Stripe for secure payment processing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with caching and synchronization
- **UI Components**: Radix UI primitives with custom shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit OAuth integration with session-based authentication using express-session
- **Payment Processing**: Stripe integration for handling payments and payouts
- **File Structure**: Monorepo with separate client, server, and shared directories

### Database Design
- **User Management**: Role-based system (student, tutor, admin) with profile information
- **Subject Catalog**: Structured subject system with codes (e.g., 'math.algebra', 'eng.writing')
- **Booking System**: Complete booking lifecycle with status tracking (pending, approved, completed, cancelled)
- **Availability Management**: Weekly recurring availability with override support for tutors
- **Review System**: Student ratings and reviews for tutors with automatic rating calculations
- **Session Storage**: PostgreSQL-based session storage for authentication persistence

### API Structure
- **Authentication Routes**: `/api/auth/*` for user authentication and session management
- **Tutor Routes**: `/api/tutors/*` for tutor discovery, profiles, and management
- **Booking Routes**: `/api/bookings/*` for creating, managing, and tracking lesson bookings
- **Payment Routes**: `/api/stripe/*` for payment processing and Stripe webhook handling
- **Subject Routes**: `/api/subjects/*` for tutor subject management
- **Availability Routes**: `/api/availability/*` for tutor schedule management

### Business Logic
- **Role-Based Access**: Different user experiences based on role (student/tutor/admin)
- **Booking Workflow**: Multi-step process from discovery to payment to lesson completion
- **Payment Model**: Upfront payment with funds held until lesson completion
- **Availability System**: Flexible scheduling with weekly patterns and date-specific overrides
- **Rating System**: Automated tutor rating calculations based on student reviews

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL via Neon Database for scalable cloud database hosting
- **Authentication**: Replit OAuth for seamless user authentication in the Replit environment
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple

### Payment Processing
- **Stripe**: Complete payment infrastructure including Connect for tutor payouts
- **Stripe Elements**: Frontend payment form components for secure card processing
- **Webhooks**: Stripe webhook integration for payment status updates

### UI and Styling
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide Icons**: Modern icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

### Development Tools
- **TypeScript**: Type safety across frontend, backend, and shared code
- **Drizzle Kit**: Database migration and schema management
- **Zod**: Runtime type validation and schema validation
- **ESBuild**: Fast JavaScript bundling for production builds