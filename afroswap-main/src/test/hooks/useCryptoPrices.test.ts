import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useCryptoPrices } from '../../hooks/useCryptoPrices';
import { CryptoCurrency } from '../../types';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('useCryptoPrices Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches crypto prices successfully', async () => {
    const mockPriceData = {
      bitcoin: { usd: 45000 },
      ethereum: { usd: 2500 },
      solana: { usd: 100 },
      stellar: { usd: 0.12 },
      ripple: { usd: 0.65 },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockPriceData),
    });

    const { result } = renderHook(() => useCryptoPrices());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.prices).toEqual({
      [CryptoCurrency.BTC]: 45000,
      [CryptoCurrency.ETH]: 2500,
      [CryptoCurrency.SOL]: 100,
      [CryptoCurrency.XLM]: 0.12,
      [CryptoCurrency.XRP]: 0.65,
    });
    expect(result.current.error).toBe(null);
  });

  it('handles fetch error with fallback prices', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useCryptoPrices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Network error');
    expect(result.current.prices).toEqual({
      [CryptoCurrency.BTC]: 45000,
      [CryptoCurrency.ETH]: 2500,
      [CryptoCurrency.SOL]: 100,
      [CryptoCurrency.XLM]: 0.12,
      [CryptoCurrency.XRP]: 0.65,
    });
  });

  it('converts USD to crypto correctly', async () => {
    const mockPriceData = {
      bitcoin: { usd: 50000 },
      ethereum: { usd: 2500 },
      solana: { usd: 100 },
      stellar: { usd: 0.10 },
      ripple: { usd: 0.65 },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockPriceData),
    });

    const { result } = renderHook(() => useCryptoPrices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Test conversions
    expect(result.current.convertToCrypto(100, CryptoCurrency.BTC)).toBe(0.002); // 100 / 50000
    expect(result.current.convertToCrypto(250, CryptoCurrency.ETH)).toBe(0.1); // 250 / 2500
    expect(result.current.convertToCrypto(10, CryptoCurrency.SOL)).toBe(0.1); // 10 / 100
    expect(result.current.convertToCrypto(1, CryptoCurrency.XLM)).toBe(10); // 1 / 0.10
    expect(result.current.convertToCrypto(1, CryptoCurrency.XRP)).toBe(1.538461538461538); // 1 / 0.65
  });

  it('converts crypto to USD correctly', async () => {
    const mockPriceData = {
      bitcoin: { usd: 50000 },
      ethereum: { usd: 2500 },
      solana: { usd: 100 },
      stellar: { usd: 0.10 },
      ripple: { usd: 0.65 },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockPriceData),
    });

    const { result } = renderHook(() => useCryptoPrices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Test conversions
    expect(result.current.convertToUSD(0.002, CryptoCurrency.BTC)).toBe(100); // 0.002 * 50000
    expect(result.current.convertToUSD(0.1, CryptoCurrency.ETH)).toBe(250); // 0.1 * 2500
    expect(result.current.convertToUSD(0.5, CryptoCurrency.SOL)).toBe(50); // 0.5 * 100
    expect(result.current.convertToUSD(100, CryptoCurrency.XLM)).toBe(10); // 100 * 0.10
    expect(result.current.convertToUSD(10, CryptoCurrency.XRP)).toBe(6.5); // 10 * 0.65
  });

  it('refreshes prices automatically every 60 seconds', async () => {
    const mockPriceData = {
      bitcoin: { usd: 45000 },
      ethereum: { usd: 2500 },
      solana: { usd: 100 },
      stellar: { usd: 0.12 },
    };

    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockPriceData),
    });

    renderHook(() => useCryptoPrices());

    // Initial fetch
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Fast-forward 60 seconds
    vi.advanceTimersByTime(60000);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    // Fast-forward another 60 seconds
    vi.advanceTimersByTime(60000);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });
  });

  it('handles manual refresh', async () => {
    const mockPriceData = {
      bitcoin: { usd: 46000 },
      ethereum: { usd: 2600 },
      solana: { usd: 110 },
      stellar: { usd: 0.13 },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockPriceData),
    });

    const { result } = renderHook(() => useCryptoPrices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Mock updated prices
    const updatedPriceData = {
      bitcoin: { usd: 47000 },
      ethereum: { usd: 2700 },
      solana: { usd: 120 },
      stellar: { usd: 0.14 },
    };

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(updatedPriceData),
    });

    // Manual refresh
    await result.current.refresh();

    await waitFor(() => {
      expect(result.current.prices[CryptoCurrency.BTC]).toBe(47000);
    });
  });

  it('returns 0 for conversions when price is not available', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({}), // Empty response
    });

    const { result } = renderHook(() => useCryptoPrices());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.convertToCrypto(100, CryptoCurrency.BTC)).toBe(0);
    expect(result.current.convertToUSD(1, CryptoCurrency.BTC)).toBe(0);
  });
});