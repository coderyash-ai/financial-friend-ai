# Full-Stack Web Application

## Overview
This project is a modern full-stack Financial Friend AI Bot web application. It aims to provide an innovative and visually appealing interface for financial guidance. The application features a dynamic one-page AI bot experience, designed to engage users with financial planning, investment advice, and tax support. Its core capabilities include AI-driven financial advice, integration with real-time financial data, comprehensive financial calculators, and secure user authentication. The business vision is to empower users with accessible and intelligent financial tools, tapping into the growing demand for personalized financial advisory services.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom CSS variables and shadcn/ui components
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing
- **UI/UX Decisions**: Responsive design with mobile-first approach, dark/light theme support, toast notifications, loading states, error handling, and a professional aesthetic. Desktop features a fixed sidebar navigation, while mobile utilizes a bottom tab bar for navigation, optimizing for different screen sizes. Avatars are integrated into the chat interface, dynamically changing poses based on context. Color schemes include a light peach landing page and a deep pink/red home page.

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: PostgreSQL-based session storage
- **AI Integration**: Primary AI is Google Gemini AI (gemini-2.5-flash model), maintaining a financial advisor personality with emoji-friendly responses and conversation history management.
- **Financial Data Integration**: NSE stock symbol lookup with fuzzy matching and Yahoo Finance API for real-time stock data (price, high/low, previous close).
- **Authentication**: Session-based authentication with password-based user accounts and Twilio Verify API for SMS OTP verification. Includes graceful handling of trial account limitations with demo login fallback.
- **Error Handling**: Centralized error handling middleware and robust error handling for API responses and authentication.

### Data Storage Solutions
- **Primary Database**: Supabase PostgreSQL database for user data persistence and chat message storage
- **ORM**: Supabase client with direct SQL operations for user management and chat history
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple.
- **Schema**: 
  - app_users table in Supabase for authentication (id, username, email, password_hash, full_name, phone_number, created_at, updated_at, is_verified)
  - chat_messages table for storing AI chat sessions (id, user_id, user_email, question, response, created_at)
  - Shared schema definitions between frontend and backend with Zod schemas for runtime type validation

### Key Features & Design Patterns
- **API Structure**: RESTful API design, `/api` prefix, request/response logging, and type-safe API client utilities.
- **Financial Calculators**: Comprehensive suite including SIP, Step-Up SIP, SWP, Retirement, EMI, and Goal Planning calculators. These feature input validation, currency formatting, and visual charts (Recharts). The Retirement Calculator now supports multiple financial goals with fixed assumptions (6% inflation, 12% expected return) and implements comprehensive future value calculations including SIP projections and shortfall/surplus analysis.
- **Tax Advisory System**: Integration for Income Tax Bill 2025 PDF with comprehensive search, parsing, and AI analysis. Provides dual responses: PDF excerpts and AI analysis, with clear indications of information source.
- **Risk Analysis**: Automated initiation of risk profiling assessment.
- **Chat History Persistence**: User questions and AI responses are automatically saved to Supabase database for authenticated users, with endpoints for retrieving chat history from database storage.
- **User Interface**: Consistent branding, professional appearance, and enhanced user experience through thoughtful layout and interaction design. Embedded error messages and smooth page transitions are implemented.

## External Dependencies
- **@neondatabase/serverless**: PostgreSQL driver
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/*** Accessible UI primitives
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **wouter**: Lightweight React router
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking
- **Tailwind CSS**: Utility-first CSS framework
- **esbuild**: JavaScript bundler
- **@google/genai**: Google Gemini AI API
- **Firebase**: Authentication (Firebase Auth), and project management
- **reCAPTCHA**: Security for authentication flows
- **pdf-parse**: PDF parsing and text extraction
- **Recharts**: Charting library for visualizations
- **Yahoo Finance API**: Real-time stock data
- **Lucide React**: Icon library