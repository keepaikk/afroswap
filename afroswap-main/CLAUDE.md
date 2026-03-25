# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm install` - Install dependencies
- `npm run dev` - Start development server on port 3000
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Environment Setup

The application requires a Gemini API key for AI-generated product descriptions:
- Set `GEMINI_API_KEY` in `.env.local`
- The key is accessed via `process.env.API_KEY` in the Gemini service

## Architecture Overview

### Core Application Structure

**Single File Architecture**: The entire application logic resides in `App.tsx` (~965 lines), implementing a complete P2P marketplace simulation with React Router for navigation.

**State Management**: Uses React Context (`AppContext`) to manage global state including:
- Current user (with role switching for demo purposes)
- Products catalog
- Active orders/trades

**Role-Based Interface**: Three distinct user personas that change the UI and available actions:
- `BUYER` - Can browse marketplace, purchase items, track orders
- `SELLER` - Can list products, manage inventory, fulfill orders  
- `ADMIN` - Can view disputes, manage platform, access admin dashboard

### Trading Flow State Machine

The core business logic follows a strict escrow-based trading workflow via `TradeStatus` enum:

1. `PENDING_PAYMENT` → Buyer initiates purchase
2. `ESCROW_LOCKED` → Crypto funds secured in escrow
3. `PENDING_SHIPMENT` → Seller prepares item for shipping
4. `IN_TRANSIT` → Item shipped and tracking active
5. `DELIVERED` → Buyer confirms receipt
6. `COMPLETED` → Funds released to seller, trade finalized
7. `DISPUTED` → Either party can escalate issues to admin resolution

### Data Models

**Core Types** (`types.ts`):
- `User`: Handles identity, roles, and reputation scoring
- `Product`: Marketplace listings with both USD and crypto pricing
- `Order`: Complete trade lifecycle with escrow addresses
- `TradeStatus`/`UserRole`/`CryptoCurrency`: Enumerated state definitions
- `CryptoCurrency`: Supports BTC, ETH, SOL, XLM, and XRP

**Mock Data** (`constants.tsx`):
- Pre-populated users, products, and crypto currency metadata
- Enables full feature demonstration without backend dependencies

### AI Integration

**Gemini Service** (`services/gemini.ts`):
- Auto-generates compelling product descriptions for seller listings
- Uses Google's Gemini API with structured prompts for African marketplace context
- Includes product categorization functionality
- Graceful error handling with fallback messages

**XRP Integration** (`hooks/useXRPWallet.ts`):
- Native XRP Ledger integration with escrow support
- Xumm wallet connectivity for mobile users
- XRP address validation and transaction handling
- Built-in conversion utilities for XRP/USD

### Key UI Components

**ProductCard**: Displays marketplace items with crypto pricing, location, and condition
**OrderEscrow**: Complete trade management interface showing escrow progress, payment details, and role-specific actions
**Dashboard**: User activity overview with trade history and reputation metrics
**AdminPanel**: Platform monitoring with dispute resolution tools

### Navigation and Routing

- Hash-based routing for single-page application deployment
- Protected admin routes with role-based access control
- Deep linking support for individual products and order tracking

### Styling Architecture

- Tailwind CSS with custom glass-morphism design system
- Consistent color palette: amber/emerald gradients, slate backgrounds
- Responsive design with mobile-first approach
- Custom utility classes for consistent visual hierarchy