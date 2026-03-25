import { http, createConfig } from 'wagmi';
import { mainnet, sepolia, polygon, arbitrum } from 'wagmi/chains';
import { injected, coinbaseWallet, walletConnect } from 'wagmi/connectors';

const projectId = 'afroswap-p2p-marketplace';

export const config = createConfig({
  chains: [mainnet, sepolia, polygon, arbitrum],
  connectors: [
    injected(),
    coinbaseWallet({ appName: 'AfroSwap' }),
    walletConnect({ projectId }),
  ],
  transports: {
    [mainnet.id]: http('https://eth.llamarpc.com'),
    [sepolia.id]: http('https://eth-sepolia.public.blastapi.io'),
    [polygon.id]: http('https://polygon.llamarpc.com'),
    [arbitrum.id]: http('https://arbitrum.llamarpc.com'),
  },
});

// Cryptocurrency price feeds
export const PRICE_FEEDS = {
  BTC: 'https://api.coindesk.com/v1/bpi/currentprice.json',
  ETH: 'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd',
  SOL: 'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
  XLM: 'https://api.coingecko.com/api/v3/simple/price?ids=stellar&vs_currencies=usd',
  XRP: 'https://api.coingecko.com/api/v3/simple/price?ids=ripple&vs_currencies=usd',
};

// AfroSwap smart contract addresses (would be deployed addresses)
export const CONTRACTS = {
  ESCROW: '0x0000000000000000000000000000000000000001',
  MARKETPLACE: '0x0000000000000000000000000000000000000002',
  DISPUTE_RESOLUTION: '0x0000000000000000000000000000000000000003',
} as const;

export declare const window: Window & {
  ethereum?: any;
};

// Check if Web3 is available
export const isWeb3Available = () => {
  return typeof window !== 'undefined' && !!window.ethereum;
};