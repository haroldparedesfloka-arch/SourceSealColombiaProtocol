# SourceSeal Protocol

## Overview

SourceSeal is a content integrity verification system implementing Colombian Law 1978 compliance for digital content protection. The application provides cryptographic sealing of content using Zero-Knowledge Proofs (ZKP), a tiered enforcement system based on violation reports, and an ethical filtering mechanism. Built as a full-stack TypeScript application with a cyberpunk-themed UI.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack Query for server state and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS v3.4 with custom cyberpunk theme (dark mode, neon colors, sharp corners)
- **Build Tool**: Vite with hot module replacement

The frontend follows a pages-based structure with reusable components. Custom hooks in `client/src/hooks/` abstract API interactions.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Validation**: Zod schemas shared between frontend and backend
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with type-safe contracts

The server implements domain-specific logic including:
- ZKP generation using modular exponentiation
- Tiered enforcement evaluation (3 levels based on report counts and financial damage)
- Cryptographic hashing for content seals

### Data Storage
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Location**: `shared/schema.ts`

Core tables:
- `seals`: Content seals with ZKP commitments and metadata
- `reports`: Violation reports linked to seals
- `enforcements`: Enforcement actions with severity levels
- `security_events`: Security audit trail

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Drizzle table definitions and Zod validation schemas
- `routes.ts`: API contract definitions with request/response types

## External Dependencies

### Database
- PostgreSQL database required (provisioned via Replit)
- Connection string via `DATABASE_URL` environment variable

### Key NPM Packages
- `drizzle-orm`: Database ORM
- `@tanstack/react-query`: Async state management
- `@radix-ui/*`: Accessible UI primitives
- `zod` / `drizzle-zod`: Runtime validation and type generation
- `snarkjs` / `circomlib`: Zero-Knowledge Proof libraries

### Development Tools
- Vite plugins for Replit integration
- esbuild for production server bundling

### Fonts (External)
- Google Fonts: Inter, JetBrains Mono, Orbitron

## Build and Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```
This creates:
- `dist/public/`: Frontend static assets
- `dist/index.js`: Bundled server

### Production Start
```bash
npm run start
```

## Recent Changes

- 2026-02-01: Added internationalization (i18n) with English/Chinese language switching
- 2026-02-01: Added ID Address field for user registration in New Seal form
- 2026-02-01: Updated database schema with idAddress column
- 2026-02-01: Created LanguageSwitcher component
- 2026-01-26: Project setup and configuration for Replit deployment
- Added server/index.ts entry point
- Configured Tailwind CSS v3.4 for compatibility
- Set up production build with Vite + esbuild
- Created PostgreSQL database tables

## GitHub Repository

Repository: https://github.com/haroldparedesfloka-arch/SourceSealColombiaProtocol
Use the Replit Git panel to sync changes with GitHub.
