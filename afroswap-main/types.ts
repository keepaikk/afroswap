
export enum UserRole {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  ADMIN = 'ADMIN'
}

export enum TradeStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  ESCROW_LOCKED = 'ESCROW_LOCKED',
  PENDING_SHIPMENT = 'PENDING_SHIPMENT',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  DISPUTED = 'DISPUTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum CryptoCurrency {
  BTC = 'BTC',
  ETH = 'ETH',
  SOL = 'SOL',
  XLM = 'XLM',
  XRP = 'XRP'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  walletAddress?: string;
  reputation: number;
  isVerified: boolean;
}

export interface Product {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number; // in USD equivalent for display
  cryptoPrice: number;
  currency: CryptoCurrency;
  category: string;
  images: string[];
  location: string;
  condition: 'New' | 'Used - Like New' | 'Used - Good' | 'Used - Fair';
  createdAt: number;
}

export interface Order {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: CryptoCurrency;
  status: TradeStatus;
  escrowAddress: string;
  trackingNumber?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  currentUser: User | null;
  products: Product[];
  orders: Order[];
  isLoading: boolean;
}
