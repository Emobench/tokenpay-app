import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { useCart } from '../contexts/CartContext';
import { api, getDiscountDetails } from '../services/api';
import { Product } from '../types';
import { 
  Home, Tag, Wallet, ShoppingCart, User, Sparkles, CheckCircle2, 
  Leaf, TrendingDown, ArrowRight, Zap, Bell, Flame,
  Camera
} from 'lucide-react';
import { QRScanner } from '../components/QRScanner';

interface CustomerDashboardScreenProps {
  onNavigateToDeals: (category?: string) => void;
  onNavigateToWallet: () => void;
  onNavigateToCart: () => void;
  onSelectProduct: (product: Product) => void;
}

export const CustomerDashboardScreen: React.FC<CustomerDashboardScreenProps> = ({
  onNavigateToDeals,
  onNavigateToWallet,
  onNavigateToCart,
  onSelectProduct
}) => {
  const { user } = useAuth();
  const { wallet } = useWallet();
  const { cartItems, addToCart } = useCart();
  const [featuredDeals, setFeaturedDeals] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [cartSuccessMessage, setCartSuccessMessage] = useState<string | null>(null);

  // QR Selection State
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);

  const handleQRScanSuccess = async (decodedText: string) => {
    try {
      const data = JSON.parse(decodedText);
      if (data.type === 'tokenpay_product' && data.productId) {
        // Fetch products list first to find match
        const list = await api.getProducts();
        const match = list.find(p => p.productId === data.productId || p.id === data.productId);
        if (match) {
          setIsQRScannerOpen(false);
          onSelectProduct(match);
        } else {
          alert(`Scanned product "${data.productName || 'unknown'}" could not be found in active inventory.`);
        }
      } else {
        alert("Invalid QR format. This is not a TokenPay shelf tag.");
      }
    } catch (err) {
      alert("Failed to parse scanned QR code. Make sure it's an in-store shelf QR tag.");
    }
  };

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const list = await api.getProducts();
        // Sort products by nearest expiry / highest discount
        const sorted = [...list].sort((a, b) => {
          const ad = getDiscountDetails(a.expiryDate).discount;
          const bd = getDiscountDetails(b.expiryDate).discount;
          return bd - ad; // highest discount first
        });
        setFeaturedDeals(sorted.slice(0, 3)); // top 3 hottest deals
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const totalCartQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 select-none overflow-y-auto animate-fadeIn pb-6">
      {/* Personalized Welcome Header */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs text-zinc-500 font-semibold tracking-wider uppercase">Welcome Back</p>
            <h2 className="text-2xl font-black text-white leading-tight font-display flex items-center gap-1.5 mt-0.5">
              Hey, {user?.name || 'Customer'}! <span className="animate-wave">👋</span>
            </h2>
          </div>
        </div>
      </div>

      {/* Main Stats Bento Section */}
      <div className="px-5 mt-4 space-y-4">
        {/* Wallet Balance Card */}
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Wallet className="w-32 h-32 text-orange-500" />
          </div>

          <div className="flex justify-between items-start z-10 relative">
            <div>
              <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">Available Balance</p>
              <h3 className="text-2xl font-black text-white font-mono mt-1">
                K{(wallet?.balance || 0).toFixed(2)}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest">Loyalty Tokens</p>
              <div className="flex items-center gap-1 justify-end mt-1 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-lg font-black font-mono">{wallet?.tokenPoints || 0} PTS</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-zinc-900 flex justify-end items-center text-xs text-zinc-400 z-10 relative">
            <button 
              onClick={onNavigateToWallet}
              className="text-orange-500 font-extrabold hover:underline flex items-center gap-1 text-[11px]"
            >
              <span>Manage Money</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Action Widgets Row */}
        <div className="grid grid-cols-2 gap-3.5">
          {/* Quick Active Deals Widget */}
          <div 
            onClick={() => onNavigateToDeals()}
            className="p-4 bg-zinc-900 hover:bg-zinc-855 border border-zinc-805 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-orange-950/40 border border-orange-500/20 flex items-center justify-center">
              <Zap className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase text-zinc-400 tracking-wider">Deals Explorer</p>
              <span className="text-[9px] text-zinc-500 block mt-0.5 line-clamp-1">Up to 50% discount</span>
            </div>
          </div>

          {/* Quick Cart summary Widget */}
          <div 
            onClick={onNavigateToCart}
            className="p-4 bg-zinc-900 hover:bg-zinc-855 border border-zinc-805 rounded-2xl cursor-pointer transition-all flex flex-col justify-between h-28 group"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-center relative">
              <ShoppingCart className="w-4 h-4 text-emerald-400" />
              {totalCartQty > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center bg-red-500 text-white font-mono font-bold text-[8px] rounded-full">
                  {totalCartQty}
                </span>
              )}
            </div>
            <div>
              <p className="text-[11px] font-black uppercase text-zinc-400 tracking-wider">My Cart Items</p>
              <span className="text-[9px] text-zinc-500 block mt-0.5 line-clamp-1">
                {totalCartQty > 0 ? `${totalCartQty} items ready to pay` : 'Your cart is empty'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Hottest Deals Section (Expiry countdowns) */}
      <div className="mt-6 px-5">
        <div className="flex items-center justify-between mb-3.5">
          <h4 className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5 text-[10.5px]">
            <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>Hot Deals Near Expiry</span>
          </h4>
          <button 
            onClick={() => onNavigateToDeals()}
            className="text-[11px] text-orange-500 font-extrabold flex items-center gap-0.5 hover:underline"
          >
            <span>See All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <span className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></span>
          </div>
        ) : featuredDeals.length === 0 ? (
          <div className="p-6 bg-zinc-900/50 border border-zinc-850 rounded-xl text-center">
            <p className="text-xs text-zinc-500">No expiring deals found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {featuredDeals.map(deal => {
              const disc = getDiscountDetails(deal.expiryDate);
              const discPrice = deal.originalPrice * (1 - disc.discount);

              return (
                <div 
                  key={deal.id}
                  onClick={() => onSelectProduct(deal)}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center gap-3.5 hover:border-orange-500/30 transition-all cursor-pointer group relative overflow-hidden"
                >
                  {/* Category Emoji Badge */}
                  <div className="w-12 h-12 rounded-xl bg-zinc-950 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform">
                    {deal.imageUrl && !deal.imageUrl.startsWith('http') ? deal.imageUrl : '🥦'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="text-xs font-bold text-white truncate leading-snug">
                        {deal.name}
                      </h5>
                    </div>

                    <p className="text-[10px] text-zinc-500 font-medium mt-0.5">
                      Expires in: {deal.expiryDate}
                    </p>

                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="text-sm font-black text-orange-500 font-mono">
                        K{discPrice.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-zinc-550 line-through font-mono">
                        K{deal.originalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Elegant Quick Add Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(deal);
                      setCartSuccessMessage(`Added ${deal.name} to Cart!`);
                      setTimeout(() => setCartSuccessMessage(null), 2500);
                    }}
                    disabled={deal.quantity <= 0}
                    className="p-2 rounded-lg bg-[#10B981] text-zinc-950 hover:bg-[#059669] transition-all cursor-pointer active:scale-95 text-xs font-bold shrink-0 self-center"
                    title="Quick Add To Cart"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sustainable Info Removed */}

      {/* Floating Success Alert Toast for Adding To Cart */}
      {cartSuccessMessage && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-[100] px-4 py-3 bg-zinc-900 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl shadow-xl flex items-center gap-2 animate-bounce">
          <ShoppingCart className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{cartSuccessMessage}</span>
        </div>
      )}

    </div>
  );
};
