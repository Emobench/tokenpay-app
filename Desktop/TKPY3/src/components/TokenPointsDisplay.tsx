import React, { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { getWallet } from '../services/walletService';
import { Coins, HelpCircle, Percent, AlertCircle } from 'lucide-react';

export const TokenPointsDisplay: React.FC = () => {
  const { user } = useAuth();
  const { useTokens, setUseTokens, cartItems, getTotals } = useCart();
  const [tokenBalance, setTokenBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTokenBalance = async () => {
    if (!user) return;
    try {
      const wallet = await getWallet(user.uid);
      setTokenBalance(wallet.tokenPoints);
    } catch {
      setTokenBalance(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTokenBalance();
  }, [user]);

  // Sync token changes dynamic listeners
  useEffect(() => {
    const handleWalletUpdate = () => {
      fetchTokenBalance();
    };
    window.addEventListener('tokenpay_wallet_update', handleWalletUpdate);
    return () => {
      window.removeEventListener('tokenpay_wallet_update', handleWalletUpdate);
    };
  }, [user]);

  if (!user || cartItems.length === 0) return null;

  const { subtotal, tokenDiscount, tokensToUse } = getTotals(tokenBalance);
  const maxDiscountCapped = subtotal * 0.5;
  const showCapAlert = useTokens && tokenBalance > maxDiscountCapped;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3.5 text-zinc-300">
      
      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Coins className="w-4 h-4 text-orange-400 animate-pulse" />
          <h4 className="text-xs font-black uppercase tracking-wider text-white">Loyalty Tokens Discount</h4>
        </div>
        <span className="text-[10px] bg-orange-500/10 text-orange-400 font-bold px-2 py-0.5 rounded font-mono">
          1 Token = K1 off
        </span>
      </div>

      <div className="flex items-center justify-between p-3 bg-zinc-950/40 border border-zinc-805 rounded-xl">
        <div>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Your Balance</p>
          <p className="text-sm font-black text-white font-mono">
            {loading ? '...' : `${tokenBalance} Tokens`}
          </p>
        </div>

        {/* Use Tokens Switch Toggle */}
        <button
          type="button"
          onClick={() => setUseTokens(!useTokens)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            useTokens ? 'bg-orange-500' : 'bg-zinc-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
              useTokens ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Applied Discount Information Screen */}
      {useTokens && (
        <div className="space-y-2 border-t border-zinc-800 pt-3 text-[11px] animate-slideDown">
          <div className="flex justify-between items-center text-zinc-400">
            <span>Points to deduct:</span>
            <span className="font-bold text-white font-mono">{tokensToUse} Tokens</span>
          </div>
          <div className="flex justify-between items-center text-zinc-400">
            <span>Instant order saving:</span>
            <span className="font-bold text-green-400 font-mono">-K{tokenDiscount.toFixed(2)}</span>
          </div>

          {/* Capped rule details info */}
          <div className="p-2 bg-zinc-950/30 border border-zinc-850 rounded-lg flex gap-1.5 text-[10px] text-zinc-500">
            <Percent className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
            <span>Savings are capped at 50% of pre-discount total (Max K{maxDiscountCapped.toFixed(2)} savings).</span>
          </div>

          {showCapAlert && (
            <div className="p-2 bg-yellow-500/5 border border-yellow-500/10 rounded-lg flex gap-1.5 text-[9.5px] text-yellow-500">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Full K{tokenBalance} balance exceeds 50% cap. Saved {tokensToUse} tokens capped.</span>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
