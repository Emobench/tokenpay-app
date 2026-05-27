import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import { TokenPointsDisplay } from '../components/TokenPointsDisplay';
import { WalletBalance } from '../components/WalletBalance';
import { ArrowLeft, CreditCard, ShoppingBag, CheckCircle, ShieldAlert, BadgePercent } from 'lucide-react';

interface CheckoutScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ onBack, onSuccess }) => {
  const { user } = useAuth();
  const { cartItems, useTokens, getTotals, checkout, clearCart } = useCart();
  const { wallet } = useWallet();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [orderComplete, setOrderComplete] = useState<any | null>(null);

  const availableTokens = wallet?.tokenPoints || 0;
  const { subtotal, tokenDiscount, finalTotal, tokensToUse } = getTotals(availableTokens);

  const handleCheckoutSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      if ((wallet?.balance || 0) < finalTotal) {
        throw new Error(`Insufficient wallet funds. You need K${finalTotal.toFixed(2)} but only have K${(wallet?.balance || 0).toFixed(2)}. Please top up first.`);
      }

      console.log("[CheckoutScreen] Initializing checkout process...");
      const res = await checkout();
      
      if (res.success) {
        console.log("[CheckoutScreen] Order completed successfully. Order ID:", res.orderId);
        setOrderComplete({
          orderId: res.orderId,
          finalTotal: res.finalTotal,
          tokensSpent: useTokens ? tokensToUse : 0,
          timestamp: new Date().toISOString()
        });
      } else {
        setError(res.error || 'Checkout transaction failed on provider gateway');
      }
    } catch (err: any) {
      console.error("[CheckoutScreen] Critical Checkout Error:", err);
      setError(err.message || 'Checkout failed due to processing error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="p-8 text-center text-zinc-400">
        Please Authenticate to proceed to order checkout.
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 overflow-y-auto select-none pb-8 relative animate-fadeIn">
      
      {/* Header */}
      <div className="bg-gradient-to-tr from-[#1A1A1C] to-[#0D0D0E] border-b border-zinc-800 px-5 py-5 flex items-center gap-3 text-white">
        <button
          onClick={onBack}
          disabled={loading}
          className="p-1.5 -ml-1 text-white hover:bg-white/10 rounded-lg transition-all cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-black tracking-tight font-display">
          Review Order Checkout
        </h2>
      </div>

      {orderComplete ? (
        /* Order complete Receipt Card screen */
        <div className="p-6 max-w-sm mx-auto mt-8 bg-zinc-900 border border-zinc-805 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-2xl animate-scaleUp">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/15 rounded-full text-emerald-400">
            <CheckCircle className="w-10 h-10 animate-bounce" />
          </div>
          <h3 className="text-lg font-black font-display text-white">Transaction completed</h3>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xs">
            Your payment of <strong className="text-emerald-400">K{orderComplete.finalTotal}</strong> was successfully deducted from your TokenPay wallet.
          </p>

          <div className="w-full bg-zinc-950/50 rounded-xl p-3 border border-zinc-850 font-mono text-[10px] text-left space-y-1.5 text-zinc-400">
            <div className="flex justify-between">
              <span>Receipt ID:</span>
              <span className="text-white font-bold truncate">{orderComplete.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span>Timestamp:</span>
              <span>{new Date(orderComplete.timestamp).toLocaleString()}</span>
            </div>
            {orderComplete.tokensSpent > 0 && (
              <div className="flex justify-between">
                <span>Loyalty Rebate:</span>
                <span className="text-orange-400 font-bold">-{orderComplete.tokensSpent} Tokens used</span>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              clearCart();
              onSuccess();
            }}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black cursor-pointer rounded-xl text-xs shadow-lg shadow-emerald-500/10"
          >
            Finished Checkout
          </button>
        </div>
      ) : (
        /* Checkout Overview Forms */
        <div className="p-5 space-y-5">
          
          {/* Active Cart items summary indicator */}
          <div className="bg-zinc-900 border border-zinc-805 rounded-2xl p-4.5 space-y-3">
            <div className="flex items-center gap-2 text-zinc-300">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-black uppercase tracking-wider text-white">Purchase Summary ({cartItems.length} items)</span>
            </div>

            <div className="space-y-2 border-t border-zinc-800 pt-2.5 max-h-[140px] overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between text-xs font-medium">
                  <div className="text-zinc-400 truncate max-w-[200px]">
                    {item.name} <span className="text-[10px] text-zinc-650">x{item.quantity}</span>
                  </div>
                  <span className="font-mono text-zinc-300">K{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Realtime Loyalty points controller component */}
          <TokenPointsDisplay />

          {/* Modern wallet helper balances panel */}
          <div className="space-y-2">
            <span className="text-[9px] font-mono uppercase font-black tracking-wider text-zinc-500 block">Deduction Wallet Account</span>
            <WalletBalance />
          </div>

          {/* Financial Totals layout details */}
          <div className="bg-zinc-900 border border-zinc-805 rounded-2xl p-4.5 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-450">
              <span>Subtotal price:</span>
              <span className="font-mono">K{subtotal.toFixed(2)}</span>
            </div>

            {useTokens && tokenDiscount > 0 && (
              <div className="flex justify-between text-green-500 font-bold">
                <span className="flex items-center gap-1">
                  <BadgePercent className="w-3.5 h-3.5" />
                  <span>Loyalty Discount:</span>
                </span>
                <span className="font-mono">-K{tokenDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="h-px bg-zinc-850 my-1"></div>

            <div className="flex justify-between text-sm pt-1">
              <span className="font-extrabold text-[#10b981] lowercase first-letter:uppercase">Total Payable cost</span>
              <span className="font-mono font-black text-orange-400 block text-sm">
                K{finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs font-bold font-mono flex gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3.5 pt-1.5">
            <button
              onClick={onBack}
              disabled={loading}
              className="py-3.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold rounded-xl text-xs cursor-pointer text-center"
            >
              Back to Cart
            </button>
            <button
              onClick={handleCheckoutSubmit}
              disabled={loading || cartItems.length === 0}
              className="py-3.5 bg-emerald-500 hover:bg-emerald-600 font-black text-zinc-950 rounded-xl text-xs cursor-pointer text-center flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="flex items-center gap-1">
                  <span className="h-3.5 w-3.5 border-2 border-zinc-950/20 border-t-zinc-955 animate-spin rounded-full inline-block" />
                  Processing...
                </span>
              ) : (
                <span>Confirm Purchase</span>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
