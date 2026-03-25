import { useState, useEffect } from 'react';
import { CryptoCurrency } from '../types';

interface PriceData {
  [key: string]: number;
}

export function useCryptoPrices() {
  const [prices, setPrices] = useState<PriceData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrices = async () => {
    try {
      setLoading(true);
      
      // Fetch from CoinGecko API
      const response = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,stellar,ripple&vs_currencies=usd'
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch crypto prices');
      }
      
      const data = await response.json();
      
      setPrices({
        [CryptoCurrency.BTC]: data.bitcoin?.usd || 0,
        [CryptoCurrency.ETH]: data.ethereum?.usd || 0,
        [CryptoCurrency.SOL]: data.solana?.usd || 0,
        [CryptoCurrency.XLM]: data.stellar?.usd || 0,
        [CryptoCurrency.XRP]: data.ripple?.usd || 0,
      });
      
      setError(null);
    } catch (err) {
      console.error('Error fetching crypto prices:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      
      // Fallback prices
      setPrices({
        [CryptoCurrency.BTC]: 45000,
        [CryptoCurrency.ETH]: 2500,
        [CryptoCurrency.SOL]: 100,
        [CryptoCurrency.XLM]: 0.12,
        [CryptoCurrency.XRP]: 0.65,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    
    // Refresh prices every 60 seconds
    const interval = setInterval(fetchPrices, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const convertToCrypto = (usdAmount: number, currency: CryptoCurrency): number => {
    const price = prices[currency];
    if (!price) return 0;
    return parseFloat((usdAmount / price).toFixed(8));
  };

  const convertToUSD = (cryptoAmount: number, currency: CryptoCurrency): number => {
    const price = prices[currency];
    if (!price) return 0;
    return parseFloat((cryptoAmount * price).toFixed(2));
  };

  return {
    prices,
    loading,
    error,
    convertToCrypto,
    convertToUSD,
    refresh: fetchPrices,
  };
}