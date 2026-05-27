import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Wallet, Transaction } from '../types';
import { getWallet, WalletStorage, depositToWallet, deductFromWallet } from '../services/walletService';
import { api, getLocalTransactions } from '../services/api';
import { useAuth } from './AuthContext';

interface WalletContextType {
  wallet: Wallet | null;
  loading: boolean;
  transactions: any[];
  refreshWallet: () => Promise<void>;
  deposit: (amount: number) => Promise<{ success: boolean; earned: number }>;
  withdraw: (amount: number) => Promise<boolean>;
  deductCheckout: (amount: number, tokensUsed: number) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<any[]>([]);

  const refreshWallet = useCallback(async () => {
    if (!user) {
      setWallet(null);
      setTransactions([]);
      return;
    }
    setLoading(true);
    try {
      const data = await getWallet(user.uid);
      setWallet(data);
      setTransactions(data.transactions || []);
    } catch (err) {
      console.error("Wallet loading failed:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  // Handle cross-page synchronized wallet refresh signals
  useEffect(() => {
    const handleWalletUpdate = () => {
      refreshWallet();
    };
    window.addEventListener('tokenpay_wallet_update', handleWalletUpdate);
    return () => {
      window.removeEventListener('tokenpay_wallet_update', handleWalletUpdate);
    };
  }, [refreshWallet]);

  const deposit = async (amount: number) => {
    if (!user) throw new Error("Need user to deposit");
    try {
      const fakeIntentId = 'pi_context_' + Math.random().toString(36).substr(2, 9);
      const res = await depositToWallet(user.uid, amount, fakeIntentId);
      
      setWallet(res);
      setTransactions(res.transactions || []);
      
      // Notify other components
      window.dispatchEvent(new Event('tokenpay_wallet_update'));
      
      return { success: true, earned: Math.floor(amount / 10) };
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const withdraw = async (amount: number) => {
    if (!user) throw new Error("Need user to withdraw");
    try {
      const currentWallet = await getWallet(user.uid);
      if (currentWallet.balance < amount) {
        throw new Error("Insufficient funds for withdrawal");
      }
      
      const newBalance = parseFloat((currentWallet.balance - amount).toFixed(2));
      const tx: Transaction = {
        id: 'tx_with_' + Math.random().toString(36).substr(2, 9),
        type: 'WITHDRAWAL',
        amount,
        timestamp: new Date().toISOString(),
        status: 'completed'
      };
      
      const updated: Wallet = {
        ...currentWallet,
        balance: newBalance,
        transactions: [tx, ...(currentWallet.transactions || [])]
      };
      
      await WalletStorage.save(updated);
      setWallet(updated);
      setTransactions(updated.transactions);
      
      // Update browser legacy mock logs
      const legacyTx = {
        id: tx.id,
        userId: user.uid,
        type: 'withdraw',
        amount: amount,
        tokenChange: 0,
        description: `Withdrew K${amount.toFixed(2)} to account`,
        timestamp: tx.timestamp
      };
      const allTx = JSON.parse(localStorage.getItem('tokenpay_mock_transactions') || '[]');
      allTx.unshift(legacyTx);
      localStorage.setItem('tokenpay_mock_transactions', JSON.stringify(allTx));

      // Notify other components
      window.dispatchEvent(new Event('tokenpay_wallet_update'));
      
      return true;
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const deductCheckout = (amount: number, tokensUsed: number) => {
    // When checkout succeeds, sync from localStorage directly for pristine states
    refreshWallet();
    // Notify other components
    window.dispatchEvent(new Event('tokenpay_wallet_update'));
  };

  return (
    <WalletContext.Provider value={{
      wallet,
      loading,
      transactions,
      refreshWallet,
      deposit,
      withdraw,
      deductCheckout
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within WalletProvider');
  return context;
};
