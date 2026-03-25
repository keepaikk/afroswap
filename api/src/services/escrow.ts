import { Server, Keypair, TransactionBuilder, Operation, Asset, Account, TimeoutInfinite } from 'stellar-sdk';
import { query } from '../db';

const HORIZON_URL = process.env.STELLAR_HORIZON_URL || 'https://horizon.stellar.org';
const NETWORK_PASSPHRASE = process.env.STELLAR_NETWORK === 'testnet' 
  ? 'Test SDF Network ; September 2015' 
  : 'Public Global Stellar Network ; September 2015';

const server = new Server(HORIZON_URL);

export interface EscrowAccount {
  address: string;
  secret: string;
  orderId: string;
}

export const createEscrowAccount = async (orderId: string): Promise<EscrowAccount> => {
  const pair = Keypair.random();
  
  // Fund the escrow account via the friendbot (testnet) or via the master account
  if (process.env.STELLAR_NETWORK === 'testnet') {
    try {
      await fetch(`https://friendbot.stellar.org?addr=${pair.publicKey()}`);
    } catch (e) {
      console.log('Friendbot funding may have failed:', e);
    }
  }
  
  return {
    address: pair.publicKey(),
    secret: pair.secret(),
    orderId
  };
};

export const lockFunds = async (
  escrowAddress: string,
  buyerSecret: string,
  amount: string,
  orderId: string
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    const buyerKeypair = Keypair.fromSecret(buyerSecret);
    
    // Load buyer account
    const buyerAccount = await server.loadAccount(buyerKeypair.publicKey());
    
    // Check if we're on testnet or mainnet
    const asset = Asset.native();
    
    // Build transaction to trust the escrow account (for 2-way trust)
    // Actually, we need to send payment TO the escrow account
    const transaction = new TransactionBuilder(buyerAccount, {
      fee: '100',
      timebounds: await server.fetchTimebounds(300),
      networkPassphrase: NETWORK_PASSPHRASE
    })
      .addOperation(Operation.payment({
        destination: escrowAddress,
        asset: asset,
        amount: amount
      }))
      .addMemo(`Lock for order ${orderId}`)
      .setTimeout(300)
      .build();
    
    transaction.sign(buyerKeypair);
    
    const result = await server.submitTransaction(transaction);
    
    // Record the escrow transaction
    await query(
      `INSERT INTO escrow_transactions (id, order_id, tx_hash, tx_type, amount, currency, lock_status, from_address, to_address)
       VALUES ($1, $2, $3, 'LOCK', $4, 'XLM', 'CONFIRMED', $5, $6)`,
      [
        require('uuid').v4(),
        orderId,
        result.hash,
        amount,
        buyerKeypair.publicKey(),
        escrowAddress
      ]
    );
    
    return { success: true, txHash: result.hash };
    
  } catch (error: any) {
    console.error('Lock funds error:', error);
    return { success: false, error: error.message };
  }
};

export const releaseFunds = async (
  escrowSecret: string,
  sellerAddress: string,
  amount: string,
  orderId: string
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    const escrowKeypair = Keypair.fromSecret(escrowSecret);
    
    // Load escrow account
    const escrowAccount = await server.loadAccount(escrowKeypair.publicKey());
    
    // Check if there's a trustline setup needed
    // For simplicity, using native XLM
    const asset = Asset.native();
    
    const transaction = new TransactionBuilder(escrowAccount, {
      fee: '100',
      timebounds: await server.fetchTimebounds(300),
      networkPassphrase: NETWORK_PASSPHRASE
    })
      .addOperation(Operation.payment({
        destination: sellerAddress,
        asset: asset,
        amount: amount
      }))
      .addMemo(`Release for order ${orderId}`)
      .setTimeout(300)
      .build();
    
    transaction.sign(escrowKeypair);
    
    const result = await server.submitTransaction(transaction);
    
    // Record the escrow transaction
    await query(
      `INSERT INTO escrow_transactions (id, order_id, tx_hash, tx_type, amount, currency, lock_status, from_address, to_address)
       VALUES ($1, $2, $3, 'RELEASE', $4, 'XLM', 'CONFIRMED', $5, $6)`,
      [
        require('uuid').v4(),
        orderId,
        result.hash,
        amount,
        escrowKeypair.publicKey(),
        sellerAddress
      ]
    );
    
    return { success: true, txHash: result.hash };
    
  } catch (error: any) {
    console.error('Release funds error:', error);
    return { success: false, error: error.message };
  }
};

export const refundFunds = async (
  escrowSecret: string,
  buyerAddress: string,
  amount: string,
  orderId: string
): Promise<{ success: boolean; txHash?: string; error?: string }> => {
  try {
    const escrowKeypair = Keypair.fromSecret(escrowSecret);
    
    const escrowAccount = await server.loadAccount(escrowKeypair.publicKey());
    const asset = Asset.native();
    
    const transaction = new TransactionBuilder(escrowAccount, {
      fee: '100',
      timebounds: await server.fetchTimebounds(300),
      networkPassphrase: NETWORK_PASSPHRASE
    })
      .addOperation(Operation.payment({
        destination: buyerAddress,
        asset: asset,
        amount: amount
      }))
      .addMemo(`Refund for order ${orderId}`)
      .setTimeout(300)
      .build();
    
    transaction.sign(escrowKeypair);
    
    const result = await server.submitTransaction(transaction);
    
    // Record the escrow transaction
    await query(
      `INSERT INTO escrow_transactions (id, order_id, tx_hash, tx_type, amount, currency, lock_status, from_address, to_address)
       VALUES ($1, $2, $3, 'REFUND', $4, 'XLM', 'CONFIRMED', $5, $6)`,
      [
        require('uuid').v4(),
        orderId,
        result.hash,
        amount,
        escrowKeypair.publicKey(),
        buyerAddress
      ]
    );
    
    return { success: true, txHash: result.hash };
    
  } catch (error: any) {
    console.error('Refund funds error:', error);
    return { success: false, error: error.message };
  }
};

export const getEscrowBalance = async (escrowAddress: string): Promise<{ balance: string }> => {
  try {
    const account = await server.loadAccount(escrowAddress);
    const nativeBalance = account.balances.find((b: any) => b.asset_type === 'native');
    return { balance: nativeBalance?.balance || '0' };
  } catch (error) {
    return { balance: '0' };
  }
};

export const validateAddress = (address: string): boolean => {
  try {
    Keypair.fromPublicKey(address);
    return true;
  } catch {
    return false;
  }
};
