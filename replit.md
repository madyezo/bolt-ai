# replit.md

## Overview

This is a comprehensive Arabic (RTL) customs management web application built with React, Express.js, and PostgreSQL. The system provides a complete administrative interface for managing customs operations including customer management, customs invoicing, banking operations, and financial reporting. The application features a fully Arabic interface with RTL support, dark/light mode themes, and a responsive design with collapsible sidebar navigation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **UI Components**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React Query (TanStack Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation
- **Internationalization**: Full Arabic RTL support with Arabic fonts (Noto Sans Arabic)

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between client and server
- **Authentication**: Session-based authentication with username/password
- **API Design**: RESTful API endpoints with JSON responses

### Database Design
- **Primary Database**: PostgreSQL with Drizzle schema definitions
- **Key Entities**: 
  - Users (authentication)
  - Customers (with type classification: export, import, transit, free)
  - Invoices (multiple types: export, import, transit, free)
  - Invoice Items (line items for invoices)
  - Bank Accounts (financial account management)
  - Treasury Transactions (cash flow tracking)
  - Receipts and Payments (financial documents)
  - Transit Items (special handling for transit invoices)

### UI/UX Architecture
- **Theme System**: Dark/light mode with CSS variables
- **RTL Support**: Complete right-to-left layout support
- **Responsive Design**: Mobile-first approach with collapsible sidebar
- **Component Library**: Modular UI components with consistent styling
- **Form Handling**: Centralized form validation and error handling

### Business Logic
- **Customer Management**: CRUD operations with type-based filtering
- **Invoice Management**: Four distinct invoice types with specific business rules
- **Financial Management**: Banking operations and treasury tracking
- **Reporting**: Financial and operational reports

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL database connection for Neon DB
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library

### UI Framework
- **@radix-ui/***: Comprehensive collection of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### Forms and Validation
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Schema validation library
- **drizzle-zod**: Integration between Drizzle and Zod

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **esbuild**: Fast JavaScript bundler for production

### Database Tools
- **drizzle-kit**: Database migration and management tools
- **connect-pg-simple**: PostgreSQL session store

### Fonts and Styling
- **Google Fonts**: Noto Sans Arabic and Roboto fonts
- **Font Awesome**: Additional icon library support