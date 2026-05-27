import { Wallet, Transaction } from '../types';

// Validation Rules
export const walletValidation = {
  // Prevent negative balance
  validateSufficientFunds: (balance: number, amount: number): boolean => {
    if (balance < amount) {
      throw new Error(`Insufficient balance. Available: K${balance.toFixed(2)}, Required: K${amount.toFixed(2)}`);
    }
    return true;
  },
  
  // Validate deposit amount
  validateDepositAmount: (amount: number): boolean => {
    if (amount <= 0) {
      throw new Error('Deposit amount must be greater than 0');
    }
    if (amount > 10000) {
      throw new Error('Maximum deposit amount is K10,000');
    }
    return true;
  },
  
  // Validate token usage
  validateTokenUsage: (tokens: number, maxTokens: number, total: number): boolean => {
    const maxDiscount = total * 0.5;
    const tokenValue = Math.min(tokens, maxDiscount);
    if (tokens > maxTokens) {
      throw new Error(`Insufficient tokens. Available: ${maxTokens}, Requested: ${tokens}`);
    }
    if (tokenValue > maxDiscount) {
      throw new Error(`Maximum discount is 50% (K${maxDiscount.toFixed(2)})`);
    }
    return true;
  }
};

// Local storage storage keys for persistence
const WALLET_KEY_PREFIX = 'tokenpay_wallet_';

export class WalletStorage {
  static async save(wallet: Wallet): Promise<void> {
    console.log(`[WalletStorage] Saving wallet for user ${wallet.userId}`, wallet);
    localStorage.setItem(`${WALLET_KEY_PREFIX}${wallet.userId}`, JSON.stringify(wallet));
    
    // Also mirror to legacy local storage wallets for backward compatibility
    const legacyWallets = JSON.parse(localStorage.getItem('tokenpay_mock_wallets') || '{}');
    legacyWallets[wallet.userId] = {
      userId: wallet.userId,
      balance: wallet.balance,
      tokenPoints: wallet.tokenPoints
    };
    localStorage.setItem('tokenpay_mock_wallets', JSON.stringify(legacyWallets));
  }
  
  static async load(userId: string): Promise<Wallet | null> {
    const data = localStorage.getItem(`${WALLET_KEY_PREFIX}${userId}`);
    if (data) {
      const parsed = JSON.parse(data) as Wallet;
      // Ensure transaction dates are properly formatted and structures are complete
      if (!parsed.transactions) parsed.transactions = [];
      return parsed;
    }
    
    // Fallback/Legacy lookup
    const legacyWallets = JSON.parse(localStorage.getItem('tokenpay_mock_wallets') || '{}');
    if (legacyWallets[userId]) {
      const legacy = legacyWallets[userId];
      const legacyTxs = JSON.parse(localStorage.getItem('tokenpay_mock_transactions') || '[]')
        .filter((t: any) => t.userId === userId)
        .map((t: any) => ({
          id: t.id || 'tx_' + Math.random().toString(36).substr(2, 9),
          type: (t.type || 'deposit').toUpperCase() as any,
          amount: t.amount || 0,
          tokensEarned: t.tokenChange && t.tokenChange > 0 ? t.tokenChange : 0,
          tokensUsed: t.tokenChange && t.tokenChange < 0 ? -t.tokenChange : 0,
          timestamp: t.timestamp || new Date().toISOString(),
          status: 'completed',
        }));

      const wallet: Wallet = {
        walletId: 'wallet_' + userId,
        userId: userId,
        role: userId.includes('vendor') ? 'vendor' : 'customer',
        balance: legacy.balance || 0,
        tokenPoints: legacy.tokenPoints || 0,
        currency: 'KWD',
        status: 'active',
        transactions: legacyTxs
      };
      await WalletStorage.save(wallet);
      return wallet;
    }

    return null;
  }
  
  static async addTransaction(userId: string, transaction: Transaction): Promise<void> {
    const wallet = await this.load(userId);
    if (wallet) {
      // Add transaction to the front of list
      wallet.transactions.unshift(transaction);
      
      // Keep legacy transaction storage in sync for backward compatibility
      const legacyTx = {
        id: transaction.id,
        userId: userId,
        type: transaction.type.toLowerCase() as any,
        amount: transaction.amount,
        tokenChange: (transaction.tokensEarned || 0) - (transaction.tokensUsed || 0),
        description: `${transaction.type} transaction`,
        timestamp: transaction.timestamp
      };
      const allTx = JSON.parse(localStorage.getItem('tokenpay_mock_transactions') || '[]');
      allTx.unshift(legacyTx);
      localStorage.setItem('tokenpay_mock_transactions', JSON.stringify(allTx));

      await this.save(wallet);
    }
  }
}

// 1. WALLET LOGIC API IMPLEMENTATIONS
export async function getWallet(userId: string): Promise<Wallet> {
  console.log(`[WalletService] Fetching wallet for ${userId}`);
  const existing = await WalletStorage.load(userId);
  if (existing) {
    return existing;
  }
  
  // Create a brand new wallet if none exists
  const isVendor = userId.includes('vendor') || userId.toLowerCase().includes('sell');
  const newWallet: Wallet = {
    walletId: 'wallet_' + Math.random().toString(36).substr(2, 9),
    userId,
    role: isVendor ? 'vendor' : 'customer',
    balance: 0.00,
    tokenPoints: 0,
    currency: 'KWD',
    status: 'active',
    transactions: []
  };
  await WalletStorage.save(newWallet);
  return newWallet;
}

export async function depositToWallet(
  userId: string, 
  amount: number, 
  stripePaymentIntentId: string
): Promise<Wallet> {
  console.log(`[WalletService] Requesting deposit of K${amount} to user ${userId} with Intent ${stripePaymentIntentId}`);
  walletValidation.validateDepositAmount(amount);
  
  const wallet = await getWallet(userId);
  
  const tokensEarned = calculateTokenPoints(amount); // 1 token per K10 spent/deposited
  
  const transaction: Transaction = {
    id: 'tx_dep_' + Math.random().toString(36).substr(2, 9),
    type: 'DEPOSIT',
    amount,
    tokensEarned,
    tokensUsed: 0,
    stripePaymentIntentId,
    timestamp: new Date().toISOString(),
    status: 'completed'
  };
  
  wallet.balance = parseFloat((wallet.balance + amount).toFixed(2));
  wallet.tokenPoints += tokensEarned;
  
  // Add the transaction to the head
  wallet.transactions.unshift(transaction);
  
  await WalletStorage.save(wallet);
  
  // Update browser-wide legacy transaction log
  const legacyTx = {
    id: transaction.id,
    userId: userId,
    type: 'deposit',
    amount: amount,
    tokenChange: tokensEarned,
    description: `Deposited K${amount.toFixed(2)} via Stripe`,
    timestamp: transaction.timestamp
  };
  const allTx = JSON.parse(localStorage.getItem('tokenpay_mock_transactions') || '[]');
  allTx.unshift(legacyTx);
  localStorage.setItem('tokenpay_mock_transactions', JSON.stringify(allTx));

  return wallet;
}

export async function deductFromWallet(
  userId: string, 
  amount: number, 
  productId?: string
): Promise<Wallet> {
  console.log(`[WalletService] Deducting K${amount} from user ${userId} for product ${productId}`);
  const wallet = await getWallet(userId);
  walletValidation.validateSufficientFunds(wallet.balance, amount);
  
  wallet.balance = parseFloat((wallet.balance - amount).toFixed(2));
  
  await WalletStorage.save(wallet);
  return wallet;
}

export function calculateTokenPoints(amountSpent: number): number {
  // Rounded down loyalty reward rate: 1 token point per K10 spent
  return Math.floor(amountSpent / 10);
}

export function applyTokenDiscount(
  total: number, 
  tokensToUse: number
): { discountedTotal: number; tokensUsed: number } {
  // Max discount is capped at 50% of total
  const maxDiscountValue = total * 0.50;
  // 1 token = K1 discount
  const desiredDiscountValue = tokensToUse;
  const actualDiscountValue = Math.min(desiredDiscountValue, maxDiscountValue);
  
  const finalizedDiscount = parseFloat(actualDiscountValue.toFixed(2));
  const finalDiscountedTotal = parseFloat(Math.max(0, total - finalizedDiscount).toFixed(2));
  
  return {
    discountedTotal: finalDiscountedTotal,
    tokensUsed: Math.ceil(finalizedDiscount)
  };
}

// Complete checkout flow
export async function processCheckoutWithWallet(
  customerId: string, 
  cartTotal: number, 
  tokensToUse: number,
  cartItems: any[]
) {
  console.log(`[WalletService] Initiating Checkout for ${customerId}, Total K${cartTotal}, Tokens to Use: ${tokensToUse}`);
  
  // Step 1: Get customer wallet
  const wallet = await getWallet(customerId);
  if (wallet.status === 'frozen') {
    throw new Error('Customer wallet is currently frozen');
  }
  
  // Step 2: Apply token discount if any
  const { discountedTotal, tokensUsed } = applyTokenDiscount(cartTotal, tokensToUse);
  
  // Step 3: Check if wallet has sufficient balance
  if (wallet.balance < discountedTotal) {
    throw new Error(`Insufficient wallet funds. You need K${discountedTotal.toFixed(2)} but only have K${wallet.balance.toFixed(2)}. Please Top Up.`);
  }
  
  // Step 4: Deduct final amount from wallet
  const finalWallet = await deductFromWallet(customerId, discountedTotal);
  
  // Step 5: Add token points for purchase
  const tokensEarned = calculateTokenPoints(cartTotal);
  
  // Adjust final tokens balance (deduct used, add earned)
  finalWallet.tokenPoints = Math.max(0, finalWallet.tokenPoints - tokensUsed) + tokensEarned;
  
  // Step 6: Record transaction
  const transaction: Transaction = {
    id: 'tx_pur_' + Math.random().toString(36).substr(2, 9),
    type: 'PURCHASE',
    amount: discountedTotal,
    tokensEarned,
    tokensUsed,
    productId: cartItems.length > 0 ? cartItems[0].productId : undefined,
    timestamp: new Date().toISOString(),
    status: 'completed'
  };
  
  finalWallet.transactions.unshift(transaction);
  await WalletStorage.save(finalWallet);
  
  // Mirror to legacy transaction logs so standard components can see it:
  const legacyTx = {
    id: transaction.id,
    userId: customerId,
    type: 'purchase',
    amount: discountedTotal,
    tokenChange: tokensEarned - tokensUsed,
    description: `Purchased ${cartItems.length} items`,
    timestamp: transaction.timestamp
  };
  const allTx = JSON.parse(localStorage.getItem('tokenpay_mock_transactions') || '[]');
  allTx.unshift(legacyTx);
  localStorage.setItem('tokenpay_mock_transactions', JSON.stringify(allTx));

  return { 
    success: true, 
    wallet: finalWallet, 
    transaction, 
    tokensEarned 
  };
}
