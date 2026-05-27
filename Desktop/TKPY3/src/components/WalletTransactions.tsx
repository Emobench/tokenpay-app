import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getWallet } from '../services/walletService';
import { Transaction } from '../types';
import { Landmark, ArrowDownLeft, ArrowUpRight, Coins, RefreshCw, Layers } from 'lucide-react';

export const WalletTransactions: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<'ALL' | 'DEPOSITS' | 'PURCHASES' | 'WITHDRAWALS' | 'REFUNDS'>('ALL');

  const fetchTransactions = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const wallet = await getWallet(user.uid);
      setTransactions(wallet.transactions || []);
    } catch (err) {
      console.error("[WalletTransactions] Failed loading history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [user]);

  // Handle external signals triggered by transactions
  useEffect(() => {
    const handleWalletUpdate = () => {
      fetchTransactions();
    };
    window.addEventListener('tokenpay_wallet_update', handleWalletUpdate);
    return () => {
      window.removeEventListener('tokenpay_wallet_update', handleWalletUpdate);
    };
  }, [user]);

  const filteredTxs = transactions.filter((tx) => {
    if (filter === 'ALL') return true;
    if (filter === 'DEPOSITS') return tx.type.toUpperCase() === 'DEPOSIT' || tx.type === 'deposit';
    if (filter === 'PURCHASES') return tx.type.toUpperCase() === 'PURCHASE' || tx.type === 'purchase';
    if (filter === 'WITHDRAWALS') return tx.type.toUpperCase() === 'WITHDRAWAL' || tx.type === 'withdraw';
    if (filter === 'REFUNDS') return tx.type.toUpperCase() === 'REFUND';
    return true;
  });

  if (!user) return null;

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* List Header and Reload Button */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest text-[9.5px]">
          Statements ledger
        </h3>
        <button 
          onClick={fetchTransactions}
          disabled={loading}
          className="text-zinc-500 hover:text-white flex items-center gap-1 text-[10px] font-mono cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync log</span>
        </button>
      </div>

      {/* Tabs Filter Bar */}
      <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-thin">
        {(['ALL', 'DEPOSITS', 'PURCHASES', 'WITHDRAWALS', 'REFUNDS'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-3 py-1.5 text-[9.5px] rounded-lg font-mono font-bold uppercase cursor-pointer whitespace-nowrap transition-all ${
              filter === type
                ? 'bg-[#10b981] text-zinc-950 shadow-md shadow-[#10b981]/10'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {loading ? (
        /* Loading skeleton list */
        <div className="space-y-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 bg-zinc-900 border border-zinc-850 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredTxs.length === 0 ? (
        /* Empty Case */
        <div className="p-8 text-center bg-zinc-900 border border-zinc-805 rounded-2xl flex flex-col items-center justify-center space-y-2">
          <Landmark className="w-8 h-8 text-zinc-700" />
          <p className="text-xs text-zinc-400 font-bold">No records matched</p>
          <p className="text-[10px] text-zinc-500">Change filters or perform a new deposit</p>
        </div>
      ) : (
        /* Statement items */
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {filteredTxs.map((tx) => {
            const rawType = tx.type.toUpperCase();
            const isDeposit = rawType === 'DEPOSIT';
            const isPurchase = rawType === 'PURCHASE';
            const isWithdrawal = rawType === 'WITHDRAWAL' || rawType === 'WITHDRAW';
            const isRefund = rawType === 'REFUND';

            const amountSign = isDeposit || isRefund ? '+' : '-';
            const amountColor = isDeposit || isRefund ? 'text-emerald-500' : 'text-zinc-200';

            return (
              <div 
                key={tx.id} 
                className="flex items-center justify-between p-3.5 bg-zinc-900 border border-zinc-805 rounded-xl hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border shrink-0 ${
                    isDeposit
                      ? 'bg-emerald-500/10 border-emerald-500/10 text-emerald-500'
                      : isWithdrawal
                      ? 'bg-orange-500/10 border-orange-500/10 text-orange-400'
                      : isRefund
                      ? 'bg-pink-500/10 border-pink-500/10 text-pink-400'
                      : 'bg-blue-500/10 border-blue-500/10 text-blue-400'
                  }`}>
                    {isDeposit && <ArrowDownLeft className="w-4 h-4" />}
                    {isWithdrawal && <ArrowUpRight className="w-4 h-4" />}
                    {isPurchase && <Coins className="w-4 h-4" />}
                    {isRefund && <Layers className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-xs font-bold text-white capitalize leading-none">
                        {isDeposit && 'Deposited funds'}
                        {isWithdrawal && 'Withdrew funds'}
                        {isPurchase && 'Store purchase'}
                        {isRefund && 'Refund rebate'}
                      </h4>
                      <span className={`text-[8.5px] px-1.5 py-0.5 font-mono font-black uppercase rounded ${
                        tx.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : tx.status === 'failed'
                          ? 'bg-red-500/10 text-red-400'
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-1 font-mono">
                      {new Date(tx.timestamp).toLocaleString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    
                    {/* Loyalty points description */}
                    {(tx.tokensEarned || tx.tokensUsed) ? (
                      <div className="flex gap-2 mt-0.5">
                        {tx.tokensEarned ? (
                          <span className="text-[9px] text-emerald-400 font-bold font-mono">+{tx.tokensEarned} earned</span>
                        ) : null}
                        {tx.tokensUsed ? (
                          <span className="text-[9px] text-pink-400 font-bold font-mono">-{tx.tokensUsed} used</span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-black font-mono ${amountColor}`}>
                    {amountSign}K{tx.amount.toFixed(2)}
                  </span>
                  {tx.stripePaymentIntentId && (
                    <p className="text-[8px] font-mono text-zinc-550 dark:text-zinc-550 uppercase mt-0.5" title="Stripe Intent ID">
                      {tx.stripePaymentIntentId.substring(0, 10)}...
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
