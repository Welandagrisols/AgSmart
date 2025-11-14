# Agrisols - Smart Farming Platform for Kenya

## Overview

Agrisols is a comprehensive agricultural platform designed specifically for Kenyan farmers to optimize crop yields through soil analysis, productivity tracking, and location-based agricultural advisory services. The platform serves two primary user roles: farmers who track their agricultural activities and agronomists who provide expert guidance.

The application provides:
- Farm record management with productivity benchmarking
- Soil analysis upload and interpretation
- Location-based crop advisory (by county and ward)
- Market listings for agricultural products
- Weather forecasting
- Real-time notifications for farming activities

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, utilizing Vite as the build tool for fast development and optimized production builds.

**UI Framework**: The application uses shadcn/ui components (New York style) built on top of Radix UI primitives. This provides accessible, customizable components with consistent styling through Tailwind CSS.

**Design System**: Material Design 3 principles adapted for agricultural context, with:
- Inter and Poppins font families for clean, legible typography
- Agricultural green color palette (`--primary: 142 76% 36%`)
- Responsive grid layouts (mobile-first: single column → 2 columns tablet → 3-4 columns desktop)
- Consistent spacing scale using Tailwind units (2, 4, 6, 8, 12, 16, 20)

**Routing**: Wouter for lightweight client-side routing, with protected routes requiring authentication.

**State Management**: 
- TanStack Query (React Query) for server state management, caching, and data synchronization
- React hooks for local component state
- Form state managed by React Hook Form with Zod validation

**Key Architectural Decisions**:
- **Client-side rendering** was chosen over SSR for simplicity and to work within Replit's deployment constraints
- **Component composition** over monolithic pages - each page is built from reusable UI primitives
- **Type safety** throughout the stack with shared TypeScript types between client and server

### Backend Architecture

**Runtime**: Node.js with Express.js framework running in ESM mode.

**API Design**: RESTful API with resource-based endpoints (`/api/farm-records`, `/api/soil-analyses`, etc.). All routes are protected by authentication middleware.

**Authentication**: Replit Auth using OpenID Connect (OIDC) with Passport.js strategy:
- Session-based authentication with PostgreSQL session store
- User sessions expire after 7 days
- Automatic token refresh handling
- User profile information stored in local database after first login

**Data Layer**: 
- **Storage Pattern**: Repository pattern implemented through `IStorage` interface for abstraction
- **Database Access**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between client and server for consistent validation

**Key Architectural Decisions**:
- **Session storage in database** rather than memory for scalability and persistence across restarts
- **Interface-based storage** allows for easy testing and potential database migrations
- **Shared schema definitions** in `/shared` directory eliminates type duplication

### Database Schema

**ORM**: Drizzle ORM with PostgreSQL dialect (configured for Neon serverless).

**Core Tables**:
1. **users** - Stores user profiles from Replit Auth
   - Supports both farmer and agronomist roles
   - Stores basic profile information (email, name, profile image)

2. **farm_records** - Agricultural activity tracking
   - Links to user, crop type, location (county/ward), GPS coordinates
   - Tracks planting/harvest dates, area, harvest amounts
   - Auto-calculates productivity metrics (kg per m²) and performance ratings

3. **soil_analyses** - Soil test results
   - Stores NPK values, pH, organic matter percentage
   - Links to user and optional farm record
   - Provides recommendations based on soil composition

4. **notifications** - User notification system
   - Supports different types (advisory, weather, market, system)
   - Read/unread tracking with timestamps

5. **market_listings** - Agricultural marketplace
   - Product listings with quantity, price, contact information
   - Location-based filtering support

6. **sessions** - Replit Auth session storage
   - Standard session table with expiration handling

**Key Design Decisions**:
- **Decimal types** for precise measurements (GPS coordinates, harvest amounts, prices)
- **Soft delete pattern** considered but not implemented - uses cascade deletes for simplicity
- **Performance ratings calculated on insert/update** rather than on-demand for faster queries
- **Location stored at multiple levels** (GPS + county/ward) for flexible querying

### External Dependencies

**Database**: 
- Neon PostgreSQL (serverless) - `@neondatabase/serverless` with WebSocket support
- Connection pooling for efficient resource usage
- Environment variable: `DATABASE_URL`

**Authentication Service**:
- Replit Auth (OIDC provider) - `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET`
- Uses standard OAuth2/OIDC flow with token refresh

**UI Component Library**:
- Radix UI primitives (20+ components) for accessible, unstyled components
- shadcn/ui styling conventions
- Lucide React for consistent iconography

**Form Handling**:
- React Hook Form for performance-optimized form state
- Hookform Resolvers for Zod schema integration

**Styling**:
- Tailwind CSS for utility-first styling
- CSS variables for theming (light/dark mode support)
- PostCSS with Autoprefixer for browser compatibility

**Development Tools**:
- TypeScript for type safety across the stack
- Vite with HMR for fast development
- ESBuild for production bundling
- Drizzle Kit for database migrations

**Key Integration Points**:
- **No external APIs currently integrated** (weather data is mocked, market is internal)
- **GPS functionality** uses browser Geolocation API
- **File uploads** for soil analysis reports (parsing logic stubbed for future implementation)

**Future Integration Opportunities**:
- Weather API integration (OpenWeatherMap, TAHMO for Kenya)
- SMS notifications (Africa's Talking, Twilio)
- Payment processing for marketplace (M-Pesa integration)
- Satellite imagery for farm mapping
- External soil testing lab integrations