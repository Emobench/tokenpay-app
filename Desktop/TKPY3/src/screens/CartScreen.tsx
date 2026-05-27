import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import { getProductEmoji } from '../services/api';
import { ArrowLeft, Trash2, Plus, Minus, CheckCircle, Flame, Coins, Sparkles } from 'lucide-react';
import { TokenPointsDisplay } from '../components/TokenPointsDisplay';

interface CartScreenProps {
  onBack: () => void;
  onNavigateToWallet: () => void;
}

export const CartScreen: React.FC<CartScreenProps> = ({ onBack, onNavigateToWallet }) => {
  const { user } = useAuth();
  const { wallet } = useWallet();
  const {
    cartItems,
    useTokens,
    setUseTokens,
    updateQuantity,
    removeFromCart,
    getTotals,
    checkout
  } = useCart();

  const [checkoutLoading, setCheckoutLoading] = useState<boolean>(false);
  const [successOrder, setSuccessOrder] = useState<any | null>(null);
  const [error, setError] = useState<string>('');

  const availableTokens = wallet?.tokenPoints || 0;
  const { subtotal, tokenDiscount, finalTotal, tokensToUse } = getTotals(availableTokens);

  const handleCheckout = async () => {
    setError('');
    setCheckoutLoading(true);
    
    const result = await checkout();
    setCheckoutLoading(false);

    if (result.success) {
      setSuccessOrder({
        orderId: result.orderId,
        finalTotal: result.finalTotal,
        discountAmount: tokenDiscount,
        originalTotal: subtotal
      });
    } else {
      setError(result.error || 'Checkout transaction failed. Please review funds.');
    }
  };

  // If the checkout is fully successful, design a gorgeously illustrated splash card
  if (successOrder) {
    return (
      <div className="flex flex-col flex-1 bg-zinc-950 p-6 items-center justify-center text-center animate-fadeIn select-none">
        <div className="w-16 h-16 bg-green-950/25 text-green-500 rounded-full flex items-center justify-center mb-5 border border-green-500/20">
          <CheckCircle className="w-9 h-9 animate-bounce-slow" />
        </div>
        
        <h2 className="text-2xl font-black font-display text-white leading-tight">
          Payment Successful!
        </h2>
        <p className="text-xs text-zinc-400 mt-1 max-w-xs">
          Your order has been authorized and inventory saved from waste!
        </p>

        {/* Detailed Order Receipt */}
        <div className="w-full max-w-sm mt-6 p-5 border border-zinc-800 bg-zinc-900 rounded-xl space-y-3.5">
          <div className="flex justify-between items-center text-xs font-semibold text-zinc-500">
            <span>Order Reference</span>
            <span className="font-mono text-zinc-300 font-bold select-all">{successOrder.orderId}</span>
          </div>
          <div className="h-px bg-zinc-800"></div>

          <div className="space-y-2 text-xs font-medium">
            <div className="flex justify-between text-zinc-400">
              <span>Original Total</span>
              <span>K{successOrder.originalTotal.toFixed(2)}</span>
            </div>
            {successOrder.discountAmount > 0 && (
              <div className="flex justify-between text-green-500">
                <span>Token Discount</span>
                <span>-K{successOrder.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-black text-white pt-1">
              <span>Amount Paid</span>
              <span className="text-orange-500">K{parseFloat(successOrder.finalTotal).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-sm mt-8 space-y-2.5">
          <button
            onClick={onBack}
            className="w-full py-3 bg-orange-500 hover:opacity-90 text-zinc-950 rounded-lg text-xs font-black cursor-pointer transition-all"
          >
            Go Back Shopping
          </button>
          <button
            onClick={onNavigateToWallet}
            className="w-full py-2.5 border border-zinc-800 text-zinc-300 rounded-lg text-xs font-bold hover:bg-zinc-850 cursor-pointer"
          >
            Check Wallet Balance
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 overflow-y-auto select-none pb-24 relative animate-fadeIn">
      {/* Top Navigation Frame */}
      <div className="sticky top-0 z-10 flex items-center gap-3 px-5 py-4 bg-zinc-900 border-b border-zinc-800 backdrop-blur-md">
        <button
          onClick={onBack}
          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-all text-zinc-600 dark:text-zinc-450 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-black text-zinc-950 dark:text-white font-display">
            Shopping Cart
          </h2>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
            {cartItems.length} categories listed
          </p>
        </div>
      </div>

      {/* Cart is empty Screen (matches screenshot 7 exactly) */}
      {cartItems.length === 0 ? (
        <div className="flex flex-col flex-1 items-center justify-center py-20 px-6 text-center">
          <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900/50 rounded-full flex items-center justify-center text-zinc-450 mb-4 border border-dashed border-zinc-300 dark:border-zinc-800">
            <Trash2 className="w-6 h-6 text-zinc-400" />
          </div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-200">Your cart is empty</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-450 mt-1 max-w-xs leading-relaxed">
            Add some discounted products to get started!
          </p>
          <button
            onClick={onBack}
            className="mt-5 px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black shadow-md shadow-orange-500/15 cursor-pointer transform active:scale-95 transition-all text-zinc-100"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="p-4 space-y-4">
          {/* Cart items list */}
          <div className="space-y-2.5">
            {cartItems.map((item) => (
              <div
                key={item.productId}
                className="flex items-center gap-3.5 p-3 bg-zinc-900 border border-zinc-800 rounded-xl"
              >
                {/* Thumb Emoji */}
                <div className="w-14 h-14 rounded bg-[#0a0a0b] border border-zinc-800 shrink-0 flex items-center justify-center text-3xl select-none">
                  {item.imageUrl && !item.imageUrl.startsWith('http') ? item.imageUrl : getProductEmoji(item.name, item.category || 'Other')}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-white leading-snug truncate">
                    {item.name}
                  </h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5 font-bold uppercase tracking-wider">
                    {item.category}
                  </p>
                  
                  {/* Prices */}
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-mono font-black text-orange-500">
                    <span>K{item.price.toFixed(2)}</span>
                    <span className="text-[10px] text-zinc-500 line-through font-normal">
                      K{item.originalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Decrement / Count / Increment modifier */}
                <div className="flex items-center bg-zinc-950 border border-zinc-800 roundedpx-1 py-0.5 shrink-0 gap-1.5">
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="p-1 hover:bg-zinc-850 rounded text-zinc-400 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-black text-zinc-200 font-mono w-4 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="p-1 hover:bg-zinc-850 rounded text-zinc-400 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Remove item button */}
                <button
                  onClick={() => removeFromCart(item.productId)}
                  className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Loyalty Tokens discount controller */}
          <TokenPointsDisplay />

          {/* Checkout pricing sum breakdown */}
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-2.5">
            <h3 className="text-xs font-extrabold text-zinc-450 uppercase tracking-widest text-[9px] mb-1">
              Totals breakdown
            </h3>
            <div className="flex justify-between items-center text-xs font-medium text-zinc-400">
              <span>Cart Subtotal</span>
              <span>K{subtotal.toFixed(2)}</span>
            </div>

            {useTokens && tokenDiscount > 0 && (
              <div className="flex justify-between items-center text-xs font-bold text-green-500">
                <span className="flex items-center gap-1 font-semibold">
                  <Coins className="w-3.5 h-3.5 shrink-0" />
                  <span>Token Points Discount</span>
                </span>
                <span>-K{tokenDiscount.toFixed(2)}</span>
              </div>
            )}

            <div className="h-px bg-zinc-800"></div>

            <div className="flex justify-between items-center pt-1">
              <span className="text-xs font-extrabold text-zinc-200 lowercase first-letter:uppercase">Total Payable</span>
              <span className="text-base font-black text-orange-500 font-display">
                K{finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-950/20 border border-red-500/25 rounded-lg text-xs text-red-400 leading-snug">
              {error}
            </div>
          )}

          {/* Perform payments checkout */}
          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="w-full py-4 bg-orange-500 hover:opacity-90 text-zinc-900 rounded-lg text-xs font-extrabold shadow-lg cursor-pointer transform active:scale-95 transition-all outline-none border-none select-none flex items-center justify-center gap-2 [font-weight:900]"
          >
            {checkoutLoading ? (
              <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Confirm Order & Buy (K{finalTotal.toFixed(2)})</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
