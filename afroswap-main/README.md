# 🌍 AfroSwap - P2P Crypto Marketplace

<div align="center">
<img width="1200" height="475" alt="AfroSwap Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Web3](https://img.shields.io/badge/Web3-F16822?style=for-the-badge&logo=web3.js&logoColor=white)

</div>

AfroSwap is a next-generation peer-to-peer cryptocurrency marketplace designed specifically for Africa. Trade physical goods using Bitcoin, Ethereum, Solana, and Stellar with institutional-grade escrow protection.

## ✨ Features

### 🔐 **Secure Trading**
- **Smart Contract Escrow**: Funds locked until delivery confirmation
- **Multi-Signature Wallets**: Enhanced security for high-value transactions
- **Dispute Resolution**: AI-assisted + human mediation system
- **Identity Verification**: KYC/AML compliance for trusted trading

### 💰 **Cryptocurrency Support**
- **Bitcoin (BTC)** - The digital gold standard
- **Ethereum (ETH)** - Smart contract functionality
- **Solana (SOL)** - High-speed, low-cost transactions
- **Stellar (XLM)** - Cross-border payment focus
- **XRP (XRP)** - Fast, low-cost international transfers
- **Real-time Pricing** - Live exchange rates from CoinGecko API

### 🚀 **Advanced Features**
- **AI Product Descriptions** - Powered by Google Gemini
- **Real-time Chat** - Socket.io messaging between traders
- **Smart Search & Filters** - Find exactly what you're looking for
- **Shipping Integration** - DHL, FedEx, Ghana Post, local couriers
- **Mobile-First Design** - Progressive Web App (PWA) ready
- **Analytics Dashboard** - Track your trading performance

### 🛡️ **Security & Compliance**
- **Rate Limiting** - API protection against abuse
- **CSRF Protection** - Cross-site request forgery prevention
- **Input Sanitization** - XSS prevention
- **Session Management** - Secure authentication
- **File Upload Validation** - Safe image processing

## 🏗️ Architecture

### **Frontend Stack**
- **React 19** with TypeScript for type safety
- **Vite** for lightning-fast development
- **TailwindCSS** with custom design system
- **Wagmi & Viem** for Web3 integration
- **React Router** for navigation
- **Axios & TanStack Query** for API management

### **Web3 Integration**
- **Wallet Connect** - MetaMask, Coinbase Wallet, WalletConnect, Xumm
- **Smart Contracts** - Escrow automation on Ethereum & XRP Ledger
- **Multi-Chain Support** - Ethereum, Polygon, Arbitrum, XRP Ledger
- **Price Feeds** - Real-time cryptocurrency pricing
- **XRP Ledger Integration** - Native escrow and payment channels

### **Backend Services** (API Ready)
- RESTful API architecture
- WebSocket for real-time features
- PostgreSQL database design
- Redis for caching and sessions
- File upload with cloud storage

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ 
- **npm** or **yarn**
- **Git**

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/afroswap.git
cd afroswap

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your API keys:
# GEMINI_API_KEY=your_gemini_api_key
# VITE_API_URL=http://localhost:8000/api
# VITE_SOCKET_URL=ws://localhost:8000

# Start development server
npm run dev
```

### Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run preview         # Preview production build

# Testing
npm run test            # Run test suite
npm run test:ui         # Run tests with UI
npm run test:coverage   # Generate coverage report
npm run test:watch      # Watch mode testing

# Code Quality
npm run lint            # ESLint checking
npm run type-check      # TypeScript checking
```

## 🧪 Testing

Comprehensive test suite with **Vitest** and **Testing Library**:

```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# E2E tests with Playwright
npm run test:e2e

# Visual regression tests
npm run test:visual
```

## 🔧 Configuration

### Web3 Configuration
```typescript
// src/config/web3.ts
export const config = createConfig({
  chains: [mainnet, sepolia, polygon, arbitrum],
  connectors: [injected(), coinbaseWallet(), walletConnect()],
  transports: { /* RPC endpoints */ }
});

// XRP Ledger configuration
export const XRP_NETWORKS = {
  mainnet: {
    name: 'XRP Ledger Mainnet',
    server: 'wss://xrplcluster.com',
  },
  testnet: {
    name: 'XRP Ledger Testnet',
    server: 'wss://s.altnet.rippletest.net:51233',
  }
};
```

### Security Settings
```typescript
// Content Security Policy
// Rate limiting: 10 requests/second
// CSRF protection enabled
// Session timeout: 24 hours
```

## 📱 Mobile Experience

AfroSwap is built with mobile-first design principles:

- **Touch-friendly UI** - 44px minimum touch targets
- **Safe Area Support** - iPhone notch and home indicator
- **Offline Capabilities** - PWA features for poor connectivity
- **Responsive Images** - Optimized for all screen sizes
- **Gesture Navigation** - Swipe-friendly interactions

## 🌍 African Market Focus

Designed specifically for African markets:

- **Local Payment Methods** - Mobile money integration ready
- **Multi-Language Support** - English, French, Arabic, Swahili
- **Regional Shipping** - Local courier integrations
- **Currency Localization** - Display in local currencies
- **Low Bandwidth Optimization** - Works on 2G networks

## 🔐 Security Features

### Smart Contract Security
```solidity
// Escrow contract features:
// - Multi-signature requirements
// - Timelock mechanisms  
// - Dispute resolution
// - Emergency recovery
```

### Application Security
- **Rate Limiting** - Prevents API abuse
- **Input Validation** - Comprehensive sanitization
- **HTTPS Everywhere** - TLS 1.3 encryption
- **Security Headers** - HSTS, CSP, X-Frame-Options

## 📊 Analytics & Monitoring

Built-in analytics dashboard provides:

- **Trading Volume** - Real-time transaction metrics
- **User Activity** - Engagement and retention
- **Geographic Data** - Market penetration insights
- **Performance Metrics** - Speed and reliability tracking

## 🚢 Deployment

### Docker Deployment
```bash
# Build and run with Docker
docker build -t afroswap .
docker run -p 80:80 afroswap

# Or use docker-compose
docker-compose up -d
```

### Production Deployment
```bash
# Build optimized bundle
npm run build

# Deploy to Vercel/Netlify
npm run deploy

# Deploy with CI/CD
# GitHub Actions workflow included
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and add tests
4. Run the test suite: `npm test`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to your fork: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- **Live Demo**: [https://afroswap.app](https://afroswap.app)
- **Documentation**: [https://docs.afroswap.app](https://docs.afroswap.app)
- **API Reference**: [https://api.afroswap.app/docs](https://api.afroswap.app/docs)
- **Status Page**: [https://status.afroswap.app](https://status.afroswap.app)

## 📞 Support

- **Discord**: [Join our community](https://discord.gg/afroswap)
- **Telegram**: [AfroSwap Official](https://t.me/afroswap)
- **Email**: [support@afroswap.app](mailto:support@afroswap.app)
- **Twitter**: [@AfroSwapHQ](https://twitter.com/afroswaphq)

---

<div align="center">

**Built with ❤️ for Africa**

[Website](https://afroswap.app) • [Documentation](https://docs.afroswap.app) • [Community](https://discord.gg/afroswap)

</div>
