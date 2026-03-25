import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { config } from '../config/web3';

// Mock context providers
const AppContext = React.createContext({
  currentUser: {
    id: 'test-user',
    name: 'Test User',
    role: 'BUYER' as any,
    reputation: 5.0,
    isVerified: true,
  },
  products: [],
  orders: [],
  setProducts: () => {},
  setOrders: () => {},
  setCurrentUser: () => {},
});

// Create test wrapper with all providers
const AllTheProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppContext.Provider value={{
            currentUser: {
              id: 'test-user',
              name: 'Test User',
              role: 'BUYER' as any,
              reputation: 5.0,
              isVerified: true,
            },
            products: [],
            orders: [],
            setProducts: vi.fn(),
            setOrders: vi.fn(),
            setCurrentUser: vi.fn(),
          }}>
            {children}
          </AppContext.Provider>
        </BrowserRouter>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

const customRender = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Mock data factories
export const createMockProduct = (overrides = {}) => ({
  id: 'test-product-1',
  sellerId: 'test-seller',
  title: 'Test Product',
  description: 'A test product for testing',
  price: 100,
  cryptoPrice: 0.001,
  currency: 'BTC' as any,
  category: 'Electronics',
  images: ['https://example.com/image.jpg'],
  location: 'Accra, Ghana',
  condition: 'New' as any,
  createdAt: Date.now(),
  ...overrides,
});

export const createMockUser = (overrides = {}) => ({
  id: 'test-user',
  name: 'Test User',
  role: 'BUYER' as any,
  reputation: 5.0,
  isVerified: true,
  walletAddress: '0x123456789',
  ...overrides,
});

export const createMockOrder = (overrides = {}) => ({
  id: 'test-order-1',
  productId: 'test-product-1',
  buyerId: 'test-buyer',
  sellerId: 'test-seller',
  amount: 0.001,
  currency: 'BTC' as any,
  status: 'PENDING_PAYMENT' as any,
  escrowAddress: '0x987654321',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  ...overrides,
});

// Re-export everything
export * from '@testing-library/react';
export { customRender as render };