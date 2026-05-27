import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Landmark, Check, Coins, Plus, Minus, Info } from 'lucide-react';
import { WalletBalance } from '../components/WalletBalance';
import { WalletTransactions } from '../components/WalletTransactions';

interface WalletScreenProps {
  onBack: () => void;
}

export const WalletScreen: React.FC<WalletScreenProps> = ({ onBack }) => {
  const { user } = useAuth();
  const { wallet, transactions, deposit, withdraw, refreshWallet } = useWallet();

  const [depositAmount, setDepositAmount] = useState<string>('');
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [showDepositModal, setShowDepositModal] = useState<boolean>(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState<boolean>(false);
  
  const [txSuccessMessage, setTxSuccessMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [actionLoading, setActionLoading] = useState<boolean>(false);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amt = parseFloat(depositAmount);
    if (!amt || amt <= 0) {
      setError('Please provide a valid deposit amount greater than K0.00');
      return;
    }
    setActionLoading(true);
    try {
      const res = await deposit(amt);
      if (res.success) {
        setTxSuccessMessage(`Success! Deposited K${amt.toFixed(2)} and earned ${res.earned} tokens!`);
        setDepositAmount('');
        setTimeout(() => {
          setShowDepositModal(false);
          setTxSuccessMessage('');
        }, 2200);
      }
    } catch (err: any) {
      setError(err.message || 'Deposit failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amt = parseFloat(withdrawAmount);
    if (!amt || amt <= 0) {
      setError('Please provide a valid withdrawal amount');
      return;
    }
    if ((wallet?.balance || 0) < amt) {
      setError('Insufficient wallet funds for this operation');
      return;
    }
    setActionLoading(true);
    try {
      const success = await withdraw(amt);
      if (success) {
        setTxSuccessMessage(`Success! Withdrew K${amt.toFixed(2)} to your linked account.`);
        setWithdrawAmount('');
        setTimeout(() => {
          setShowWithdrawModal(false);
          setTxSuccessMessage('');
        }, 2200);
      }
    } catch (err: any) {
      setError(err.message || 'Withdrawal failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 overflow-y-auto select-none pb-8 relative animate-fadeIn">
      {/* Wallet Top Header */}
      <div className="bg-gradient-to-tr from-[#1A1A1C] to-[#0D0D0E] border-b border-zinc-800 px-5 py-5 flex items-center gap-3 text-white">
        <button
          onClick={onBack}
          className="p-1.5 -ml-1 text-white hover:bg-white/10 dark:hover:bg-zinc-800 rounded-lg transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-black tracking-tight font-display">
          My Wallet Hub
        </h2>
      </div>

      <div className="px-5 mt-5 space-y-6">
        {/* Dynamic Balance Card */}
        <WalletBalance onTransactionSuccess={refreshWallet} />

        {/* Dynamic Bank Withdraw trigger */}
        <div className="p-4 bg-zinc-900 border border-zinc-805 rounded-2xl flex items-center justify-between text-xs">
          <div className="space-y-0.5">
            <span className="font-bold text-white block">Cellular & Bank Withdrawals</span>
            <span className="text-[10px] text-zinc-500 block">Withdraw to active bank credentials instantly.</span>
          </div>
          <button
            onClick={() => {
              setError('');
              setTxSuccessMessage('');
              setShowWithdrawModal(true);
            }}
            className="py-2.5 px-4 bg-orange-500 hover:bg-orange-600 text-zinc-950 rounded-xl text-xs font-black cursor-pointer shadow transform active:scale-95 transition-all text-center"
          >
            Withdrawal
          </button>
        </div>

        {/* Instructions on how loyalty points work */}
        <div className="p-4 bg-zinc-900 border border-zinc-805 rounded-xl">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
            <Info className="w-4 h-4 text-orange-500" />
            <span>How Token Points Work</span>
          </h3>
          <ul className="space-y-2 text-[11px] text-zinc-400 font-medium leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <span>Earn <strong className="text-zinc-200">1 Token for every K10 spent</strong> on discounted deals.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <span>Earn <strong className="text-zinc-200">1 Token for every K10 deposited</strong> ahead into your wallet.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <span>Use Tokens for instant discounts on checkout (<strong className="text-zinc-200">1 Token = K1 off</strong>), offsetting up to 50% of your total order.</span>
            </li>
          </ul>
        </div>

        {/* Dynamic transaction statement list */}
        <WalletTransactions />
      </div>

      {/* --- Withdraw Modal --- */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center p-5 z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 w-full max-w-sm shadow-xl animate-scaleUp">
            <h3 className="text-lg font-black font-display text-white mb-2">
              Withdraw Funds
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Withdraw available funds back to your bank account or cellular gateway instantly.
            </p>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Amount to Withdraw
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500 font-bold text-sm">
                    K
                  </span>
                  <input
                    type="number"
                    step="any"
                    placeholder="e.g. 50.00"
                    value={withdrawAmount}
                    onChange={(e) => {
                      setWithdrawAmount(e.target.value);
                      setError('');
                    }}
                    required
                    className="w-full pl-8 pr-4 py-3 bg-zinc-950 border border-zinc-800 text-white rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold font-mono"
                  />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">
                  Max withdrawable: K{wallet?.balance?.toFixed(2) || '0.00'}
                </p>
              </div>

              {error && <p className="text-xs text-red-500 dark:text-red-455 font-semibold">{error}</p>}
              {txSuccessMessage && (
                <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/20 text-green-600 dark:text-green-400 rounded-xl text-xs font-bold flex items-center gap-1.5 leading-snug">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{txSuccessMessage}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex-1 py-2.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-zinc-950 font-extrabold rounded-lg text-xs cursor-pointer transition-all [font-weight:900]"
                >
                  {actionLoading ? 'withdrawing...' : 'Withdraw'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
