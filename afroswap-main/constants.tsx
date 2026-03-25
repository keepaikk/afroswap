
import { UserRole, CryptoCurrency, Product, User } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Kofi Mensah',
    role: UserRole.SELLER,
    reputation: 4.8,
    isVerified: true,
  },
  {
    id: 'user_2',
    name: 'Ama Serwaa',
    role: UserRole.BUYER,
    reputation: 5.0,
    isVerified: true,
  },
  {
    id: 'admin_1',
    name: 'System Admin',
    role: UserRole.ADMIN,
    reputation: 5.0,
    isVerified: true,
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    sellerId: 'user_1',
    title: 'iPhone 13 Pro Max - 256GB Gold',
    description: 'Barely used iPhone 13 Pro Max. Battery health 98%. Comes with original box and charger.',
    price: 850,
    cryptoPrice: 0.012,
    currency: CryptoCurrency.BTC,
    category: 'Electronics',
    images: ['https://picsum.photos/seed/iphone/800/600'],
    location: 'Accra, Ghana',
    condition: 'Used - Like New',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'p2',
    sellerId: 'user_1',
    title: 'Modern Coffee Table - Handcrafted Wood',
    description: 'Beautifully handcrafted coffee table made from Ghanaian Teak wood.',
    price: 250,
    cryptoPrice: 5.5,
    currency: CryptoCurrency.SOL,
    category: 'Furniture',
    images: ['https://picsum.photos/seed/table/800/600'],
    location: 'Kumasi, Ghana',
    condition: 'New',
    createdAt: Date.now() - 172800000,
  },
  {
    id: 'p3',
    sellerId: 'user_1',
    title: 'Canon EOS R6 Mirrorless Camera',
    description: 'Professional grade mirrorless camera. Includes 24-105mm lens kit.',
    price: 2200,
    cryptoPrice: 0.85,
    currency: CryptoCurrency.ETH,
    category: 'Photography',
    images: ['https://picsum.photos/seed/camera/800/600'],
    location: 'Accra, Ghana',
    condition: 'New',
    createdAt: Date.now() - 259200000,
  }
];

export const CRYPTO_INFO = {
  [CryptoCurrency.BTC]: { name: 'Bitcoin', icon: '₿', color: 'text-orange-500' },
  [CryptoCurrency.ETH]: { name: 'Ethereum', icon: 'Ξ', color: 'text-blue-400' },
  [CryptoCurrency.SOL]: { name: 'Solana', icon: 'S', color: 'text-purple-500' },
  [CryptoCurrency.XLM]: { name: 'Stellar', icon: 'X', color: 'text-gray-300' },
  [CryptoCurrency.XRP]: { name: 'XRP', icon: 'X', color: 'text-indigo-400' },
};
