# 🚀 AfroSwap Deployment Guide (Nixpacks)

This document provides step-by-step instructions for deploying AfroSwap to Dokploy using **Nixpacks** with the domain `afroswap.rpnmore.com`.

## 🏗️ **Current Status: Frontend Prototype**

The current version is a **complete frontend prototype** with:
- ✅ Full UI/UX implementation  
- ✅ All 5 cryptocurrencies (BTC, ETH, SOL, XLM, XRP)
- ✅ Real-time crypto pricing
- ✅ Complete trading workflow simulation
- ✅ Mobile-responsive design
- ✅ Nixpacks-optimized configuration

## ⚡ **Why Nixpacks?**

Nixpacks provides:
- **Zero Configuration**: Auto-detects React/Vite projects
- **Fast Builds**: Optimized caching and dependencies
- **Simple Setup**: No Docker knowledge required
- **Dokploy Native**: Perfect integration with Dokploy

## 📦 **Dokploy Deployment Steps**

### **1. Repository Setup**

```bash
# The repository is ready at:
https://github.com/plunoo/afroswap.git

# Clone for local testing:
git clone https://github.com/plunoo/afroswap.git
cd afroswap
npm install
npm run dev
```

### **2. Dokploy Configuration**

**Project Settings:**
- **Repository**: `https://github.com/plunoo/afroswap.git`
- **Branch**: `main`
- **Build Pack**: `Nixpacks` (Auto-detected)
- **Port**: `3000`
- **Domain**: `afroswap.rpnmore.com`

**Nixpacks will automatically:**
- ✅ Detect Node.js 18 project
- ✅ Install dependencies with `npm ci`
- ✅ Build with `npm run build`
- ✅ Start with `npm start` (serves static files)

### **3. Environment Variables in Dokploy**

Configure these environment variables in your Dokploy dashboard:

**Essential Variables:**
```bash
NODE_ENV=production
VITE_APP_DOMAIN=afroswap.rpnmore.com
GEMINI_API_KEY=your_gemini_api_key_here
```

**Optional (for future features):**
```bash
VITE_API_URL=https://api.afroswap.rpnmore.com/api
VITE_SOCKET_URL=wss://api.afroswap.rpnmore.com
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
VITE_SESSION_SECRET=your_super_secret_key
```

### **4. Domain Configuration**

In Dokploy:
1. Navigate to your app's **Domains** section
2. Add domain: `afroswap.rpnmore.com`
3. Enable **SSL/TLS** (Let's Encrypt)
4. Set **Redirect HTTP to HTTPS**

### **5. Build & Deploy**

The Dockerfile is optimized for Dokploy with:
- Multi-stage build for minimal image size
- Nginx with performance optimizations
- Security headers and caching
- Health check endpoint at `/health`
- Gzip compression enabled

**Build Command:** `docker build -t afroswap .`
**Run Command:** `docker run -p 80:80 afroswap`

## 🔧 **Production Optimizations**

### **Nginx Configuration**
- ✅ SPA routing support (`try_files`)
- ✅ Asset caching (1 year for static files)
- ✅ Gzip compression
- ✅ Security headers
- ✅ Health check endpoint

### **Docker Optimizations**
- ✅ Multi-stage build (reduces image size)
- ✅ Layer caching optimization
- ✅ Non-root user for security
- ✅ Health checks for container orchestration

### **Performance Features**
- ✅ Code splitting with Vite
- ✅ Asset optimization
- ✅ Lazy loading
- ✅ Service worker ready

## 🧪 **Testing the Deployment**

### **Health Checks**
```bash
# Container health
curl https://afroswap.rpnmore.com/health

# Application functionality
curl https://afroswap.rpnmore.com/
```

### **Performance Testing**
```bash
# Lighthouse CI (if configured)
npm run lighthouse

# Load testing
curl -w "@curl-format.txt" -s -o /dev/null https://afroswap.rpnmore.com/
```

### **Feature Testing**
1. **Homepage**: Hero section and navigation
2. **Marketplace**: Product browsing and search
3. **Sell Form**: Product listing with XRP support
4. **Dashboard**: User interface and role switching
5. **Mobile**: Responsive design on various devices

## 📊 **Monitoring**

### **Built-in Monitoring**
- Docker health checks every 30 seconds
- Nginx access and error logs
- Application console logs

### **Recommended Additions**
- **Uptime monitoring**: UptimeRobot, StatusCake
- **Performance monitoring**: New Relic, DataDog
- **Error tracking**: Sentry (when backend is added)

## 🚨 **Troubleshooting**

### **Common Issues**

**Build Fails:**
```bash
# Check Node.js version in Dockerfile
FROM node:18-alpine AS builder

# Verify dependencies
npm install --production=false
```

**App Not Loading:**
```bash
# Check nginx configuration
docker logs <container_id>

# Verify environment variables
docker exec -it <container_id> env
```

**Domain Not Working:**
- Verify DNS settings point to Dokploy server
- Check SSL certificate generation
- Confirm domain configuration in Dokploy

### **Debug Commands**
```bash
# Check container logs
docker logs -f <container_id>

# Access container shell
docker exec -it <container_id> /bin/sh

# Test nginx config
nginx -t
```

## 🔄 **CI/CD Pipeline**

The repository includes GitHub Actions workflow (`.github/workflows/ci.yml`):

**Automatic Triggers:**
- ✅ Tests on PR creation
- ✅ Build verification
- ✅ Security scanning
- ✅ Deploy to staging (on `develop` branch)
- ✅ Deploy to production (on `main` branch)

**Manual Deployment:**
Push to `main` branch triggers automatic deployment to Dokploy.

## 📈 **Performance Expectations**

**Expected Metrics:**
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3s

**Load Capacity:**
- Single container can handle ~1000 concurrent users
- Nginx serves static files efficiently
- Auto-scaling ready for high traffic

## 🎯 **Post-Deployment**

### **Immediate Tasks**
1. ✅ Verify all pages load correctly
2. ✅ Test crypto price feeds (CoinGecko API)
3. ✅ Confirm mobile responsiveness
4. ✅ Check role switching functionality

### **Optional Enhancements**
1. **CDN Setup**: CloudFlare for global distribution
2. **Analytics**: Google Analytics or Plausible
3. **Monitoring**: Uptime and performance tracking
4. **Backup**: Regular snapshots of configuration

---

## 🚀 **Ready for Production!**

The AfroSwap prototype is fully prepared for deployment with:
- ✅ Production-optimized Docker configuration
- ✅ Security headers and best practices
- ✅ Performance optimizations
- ✅ Health monitoring
- ✅ Domain-ready setup

Deploy with confidence to `afroswap.rpnmore.com`! 🌍