import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getWallet } from '../services/walletService';
import { Coins, Plus, Landmark, RefreshCw } from 'lucide-react';
import { TopUpModal } from './TopUpModal';
import { Wallet } from '../types';

interface WalletBalanceProps {
  onTransactionSuccess?: () => void;
}

export const WalletBalance: React.FC<WalletBalanceProps> = ({ onTransactionSuccess }) => {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isTopUpOpen, setIsTopUpOpen] = useState<boolean>(false);

  const fetchWallet = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getWallet(user.uid);
      setWallet(data);
    } catch (err) {
      console.error("[WalletBalance] Failed loading wallet:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, [user]);

  // Listener to auto-update wallet after trigger operations
  useEffect(() => {
    const handleWalletUpdate = () => {
      fetchWallet();
    };
    window.addEventListener('tokenpay_wallet_update', handleWalletUpdate);
    return () => {
      window.removeEventListener('tokenpay_wallet_update', handleWalletUpdate);
    };
  }, [user]);

  const handleTopUpSuccess = (amount: number, tokensEarned: number) => {
    // Refresh self
    fetchWallet();
    
    // Broadcast change
    window.dispatchEvent(new Event('tokenpay_wallet_update'));
    
    if (onTransactionSuccess) {
      onTransactionSuccess();
    }
  };

  if (!user) {
    return (
      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-center text-xs text-zinc-500">
        Please Authenticate to view wallet balance.
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-tr from-[#1A1A1C] to-[#0D0D0E] border border-zinc-800 rounded-2xl p-5 relative overflow-hidden text-zinc-100 shadow-xl animate-fadeIn">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 h-40 w-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between relative z-10">
        <div>
          <span className="text-[10px] bg-zinc-800/60 text-zinc-400 font-bold px-2 py-0.5 rounded uppercase tracking-wider font-mono">
            {wallet?.currency || 'KWD'} Account
          </span>
          <p className="text-[11px] text-zinc-400 font-bold mt-2 uppercase tracking-wide">Available Balance</p>
          <h1 className="text-3xl font-black font-display text-white mt-1 tracking-tight">
            {loading ? (
              <span className="h-6 w-24 bg-zinc-800 rounded animate-pulse inline-block" />
            ) : (
              <span>K{wallet?.balance?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}</span>
            )}
          </h1>
        </div>
        
        <button
          onClick={() => setIsTopUpOpen(true)}
          className="p-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl cursor-pointer shadow-md shadow-emerald-500/10 transform active:scale-95 transition-all flex items-center gap-1 text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Top Up</span>
        </button>
      </div>

      {/* Row details showing loyalty token point meters */}
      <div className="grid grid-cols-2 gap-3 mt-5 border-t border-zinc-850 pt-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-orange-500/10 border border-orange-500/10 rounded-xl text-orange-400 shrink-0">
            <Coins className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Loyalty Tokens</p>
            <h4 className="text-xs font-black text-orange-400 font-mono">
              {loading ? '...' : `${wallet?.tokenPoints || 0} Points`}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#10b981]/10 border border-[#10b981]/10 rounded-xl text-[#10b981] shrink-0">
            <Landmark className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Wallet Status</p>
            <h4 className="text-xs font-black text-[#10b981] capitalize font-mono">
              {wallet?.status || 'Active'}
            </h4>
          </div>
        </div>
      </div>

      {/* Reload button helper */}
      <button 
        onClick={fetchWallet}
        className="absolute bottom-2 right-2 text-zinc-700 hover:text-zinc-500 transition-colors cursor-pointer"
        title="Refresh Wallet Balance"
      >
        <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
      </button>

      {/* Embedded Stripe Modal */}
      <TopUpModal
        userId={user.uid}
        isOpen={isTopUpOpen}
        onClose={() => setIsTopUpOpen(false)}
        onSuccess={handleTopUpSuccess}
      />
    </div>
  );
};
