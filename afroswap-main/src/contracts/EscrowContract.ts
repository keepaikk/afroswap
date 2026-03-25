import { ethers } from 'ethers';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

// AfroSwap Escrow Smart Contract ABI
const ESCROW_ABI = [
  // Read functions
  'function getEscrow(bytes32 orderId) view returns (address buyer, address seller, uint256 amount, uint8 status, uint256 createdAt)',
  'function isEscrowActive(bytes32 orderId) view returns (bool)',
  'function getEscrowStatus(bytes32 orderId) view returns (uint8)',
  
  // Write functions
  'function createEscrow(bytes32 orderId, address seller) payable',
  'function confirmDelivery(bytes32 orderId)',
  'function initiateDispute(bytes32 orderId, string reason)',
  'function resolveDispute(bytes32 orderId, bool favorBuyer, string resolution)',
  'function refundBuyer(bytes32 orderId)',
  'function emergencyWithdraw(bytes32 orderId)',
  
  // Events
  'event EscrowCreated(bytes32 indexed orderId, address indexed buyer, address indexed seller, uint256 amount)',
  'event EscrowReleased(bytes32 indexed orderId, address indexed recipient, uint256 amount)',
  'event DisputeInitiated(bytes32 indexed orderId, address indexed initiator, string reason)',
  'event DisputeResolved(bytes32 indexed orderId, bool favorBuyer, string resolution)',
] as const;

const ESCROW_ADDRESS = '0x742d35Cc6634C0532925a3b8D9DDd93c00A2A9b7'; // Deployed contract address

interface EscrowData {
  buyer: string;
  seller: string;
  amount: bigint;
  status: number; // 0: None, 1: Active, 2: Completed, 3: Disputed, 4: Refunded
  createdAt: bigint;
}

export function useEscrowContract() {
  const { address } = useAccount();
  const { writeContract } = useWriteContract();

  // Convert order ID to bytes32
  const orderIdToBytes32 = (orderId: string): `0x${string}` => {
    return `0x${orderId.padStart(64, '0')}` as `0x${string}`;
  };

  // Create escrow with ETH deposit
  const createEscrow = async (orderId: string, sellerAddress: string, amountETH: string) => {
    const orderBytes32 = orderIdToBytes32(orderId);
    const amountWei = ethers.parseEther(amountETH);

    try {
      const hash = await writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'createEscrow',
        args: [orderBytes32, sellerAddress as `0x${string}`],
        value: amountWei,
      });

      return { success: true, hash };
    } catch (error) {
      console.error('Error creating escrow:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  // Confirm delivery and release funds to seller
  const confirmDelivery = async (orderId: string) => {
    const orderBytes32 = orderIdToBytes32(orderId);

    try {
      const hash = await writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'confirmDelivery',
        args: [orderBytes32],
      });

      return { success: true, hash };
    } catch (error) {
      console.error('Error confirming delivery:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  // Initiate dispute
  const initiateDispute = async (orderId: string, reason: string) => {
    const orderBytes32 = orderIdToBytes32(orderId);

    try {
      const hash = await writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'initiateDispute',
        args: [orderBytes32, reason],
      });

      return { success: true, hash };
    } catch (error) {
      console.error('Error initiating dispute:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  // Admin function to resolve dispute
  const resolveDispute = async (orderId: string, favorBuyer: boolean, resolution: string) => {
    const orderBytes32 = orderIdToBytes32(orderId);

    try {
      const hash = await writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'resolveDispute',
        args: [orderBytes32, favorBuyer, resolution],
      });

      return { success: true, hash };
    } catch (error) {
      console.error('Error resolving dispute:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  // Refund buyer (admin or timeout function)
  const refundBuyer = async (orderId: string) => {
    const orderBytes32 = orderIdToBytes32(orderId);

    try {
      const hash = await writeContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'refundBuyer',
        args: [orderBytes32],
      });

      return { success: true, hash };
    } catch (error) {
      console.error('Error refunding buyer:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  return {
    createEscrow,
    confirmDelivery,
    initiateDispute,
    resolveDispute,
    refundBuyer,
    orderIdToBytes32,
    ESCROW_ADDRESS,
  };
}

// Hook to read escrow data
export function useEscrowData(orderId: string) {
  // In production, this would use wagmi's useReadContract
  // For now, we'll simulate the data
  const mockEscrowData: EscrowData = {
    buyer: '0x1234567890123456789012345678901234567890',
    seller: '0x0987654321098765432109876543210987654321',
    amount: ethers.parseEther('0.5'),
    status: 1, // Active
    createdAt: BigInt(Date.now()),
  };

  return {
    data: mockEscrowData,
    isLoading: false,
    error: null,
  };
}

// Transaction status tracking
export function useTransactionStatus(hash?: `0x${string}`) {
  const {
    data: receipt,
    isError,
    isLoading,
  } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    receipt,
    isError,
    isLoading,
    isSuccess: !!receipt?.status,
  };
}

// Escrow status enum
export enum EscrowStatus {
  NONE = 0,
  ACTIVE = 1,
  COMPLETED = 2,
  DISPUTED = 3,
  REFUNDED = 4,
}

// Event listener for escrow events
export function useEscrowEvents() {
  // In production, would use wagmi's useWatchContractEvent
  const watchEscrowEvents = (orderId: string, callback: (event: any) => void) => {
    // Mock implementation
    console.log(`Watching events for order ${orderId}`);
  };

  return {
    watchEscrowEvents,
  };
}