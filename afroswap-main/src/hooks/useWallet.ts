import { useAccount, useConnect, useDisconnect, useBalance } from 'wagmi';
import { injected, coinbaseWallet } from 'wagmi/connectors';
import { mainnet, sepolia } from 'wagmi/chains';

export function useWallet() {
  const { address, isConnected, chain } = useAccount();
  const { connect, connectors, error, isLoading } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useBalance({
    address,
  });

  const connectWallet = (connectorType: 'metamask' | 'coinbase' = 'metamask') => {
    const connector = connectorType === 'metamask' 
      ? injected() 
      : coinbaseWallet({ appName: 'AfroSwap' });
    
    connect({ connector });
  };

  const getFormattedBalance = () => {
    if (!balance) return '0.0000';
    return parseFloat(balance.formatted).toFixed(4);
  };

  const getSupportedChains = () => [mainnet, sepolia];

  return {
    address,
    isConnected,
    chain,
    balance: getFormattedBalance(),
    error: error?.message,
    isLoading,
    connectWallet,
    disconnect,
    supportedChains: getSupportedChains(),
  };
}