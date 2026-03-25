# AfroSwap Backend - README

## Quick Start

### 1. Database Setup
```bash
# Start PostgreSQL with Docker
cd /home/jasper/afroswap/api
docker-compose up -d db

# Run migrations
npm run db:migrate
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Start API
```bash
npm run dev    # Development
npm run build && npm start   # Production
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile (auth required)

### Products
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product
- `POST /api/products` - Create product (auth)
- `PATCH /api/products/:id` - Update product (owner)
- `DELETE /api/products/:id` - Delete product (owner)

### Orders
- `POST /api/orders` - Create order (auth)
- `GET /api/orders/buying` - My purchases (auth)
- `GET /api/orders/selling` - My sales (auth)
- `PATCH /api/orders/:id/status` - Update status

### Escrow (Stellar)
- `POST /api/escrow/create` - Create escrow for order
- `POST /api/escrow/lock` - Lock funds (buyer)
- `POST /api/escrow/release` - Release funds (seller)
- `POST /api/escrow/refund` - Refund (on dispute)

### WhatsApp (n8n)
- `POST /api/whatsapp/webhook` - n8n webhook endpoint

## WhatsApp Commands
- `/list [category]` - Browse products
- `/buy [product_id]` - Buy a product
- `/order [order_id]` - Check order
- `/dispute [reason]` - Raise dispute
- `/confirm [order_id]` - Confirm delivery
- `/help` - Show commands

## Order Status Flow
```
PENDING_PAYMENT → ESCROW_LOCKED → PENDING_SHIPMENT → IN_TRANSIT → DELIVERED → COMPLETED
                       ↓               ↓                  ↓           ↓
                   DISPUTED ←---------+------------------+----------+
```

## Environment Variables
```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret
STELLAR_NETWORK=public
STELLAR_HORIZON_URL=https://horizon.stellar.org
N8N_WEBHOOK_URL=http://localhost:5678/webhook/afroswap
FRONTEND_URL=https://afroswap.rpnmore.com
```
