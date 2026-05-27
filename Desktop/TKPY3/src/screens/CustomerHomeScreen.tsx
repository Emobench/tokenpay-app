import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWallet } from '../contexts/WalletContext';
import { api, getDiscountDetails, getProductEmoji } from '../services/api';
import { Product } from '../types';
import { 
  LogOut, ShoppingCart, Wallet, SlidersHorizontal, 
  EyeOff, Search, Loader2, RefreshCw, Bell, BellRing, X, Sparkles, Check, Tag, Settings,
  Camera
} from 'lucide-react';
import { QRScanner } from '../components/QRScanner';

interface CustomerHomeScreenProps {
  onNavigateToCart: () => void;
  onNavigateToWallet: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenSettings: () => void;
}

interface NotificationItem {
  id: string;
  productId: string;
  productName: string;
  originalPrice: number;
  discountPercent: number;
  discountedPrice: number;
  category: string;
  badge: string;
  timestamp: string;
  read: boolean;
}

const CATEGORIES = ['All', 'Dairy', 'Bakery', 'Meat', 'Fruits', 'Vegetables'];

export const CustomerHomeScreen: React.FC<CustomerHomeScreenProps> = ({
  onNavigateToCart,
  onNavigateToWallet,
  onSelectProduct,
  onOpenSettings
}) => {
  const { user, logout, switchRole } = useAuth();
  const { addToCart, cartItems } = useCart();
  const { wallet } = useWallet();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Notification States
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<NotificationItem | null>(null);
  const [cartSuccessMessage, setCartSuccessMessage] = useState<string | null>(null);

  // QR Selection State
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);

  const handleQRScanSuccess = (decodedText: string) => {
    try {
      const data = JSON.parse(decodedText);
      if (data.type === 'tokenpay_product' && data.productId) {
        // Find matching product
        const match = products.find(p => p.productId === data.productId || p.id === data.productId);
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

  const fetchItems = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const loadNotifications = (): NotificationItem[] => {
    const dataStr = localStorage.getItem('tokenpay_notifications');
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        if (Array.isArray(parsed)) {
          setNotifications(parsed);
          return parsed;
        }
      } catch {
        // fail gracefully
      }
    }
    // Seed standard dummy elements for initial loading demo if none exist yet
    const defaultNotifs: NotificationItem[] = [];
    localStorage.setItem('tokenpay_notifications', JSON.stringify(defaultNotifs));
    setNotifications(defaultNotifs);
    return defaultNotifs;
  };

  useEffect(() => {
    fetchItems();
    const list = loadNotifications();
    
    // Automatically trigger visual alert for any unread discount
    const unread = list.find(n => !n.read);
    if (unread) {
      setActiveToast(unread);
    }

    // Register active broadcaster listener for real-time customer alert feedback
    const handleNewDiscount = (e: Event) => {
      const customEvent = e as CustomEvent<NotificationItem>;
      if (customEvent && customEvent.detail) {
        const item = customEvent.detail;
        
        // Reload notifications lists
        const updated = loadNotifications();
        
        // Push notification popup element
        setActiveToast(item);
      }
    };

    window.addEventListener('tokenpay-new-discount-item', handleNewDiscount);
    return () => {
      window.removeEventListener('tokenpay-new-discount-item', handleNewDiscount);
    };
  }, []);

  const handleViewNotification = (notif: NotificationItem) => {
    const dataStr = localStorage.getItem('tokenpay_notifications');
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map(n => n.id === notif.id ? { ...n, read: true } : n);
          localStorage.setItem('tokenpay_notifications', JSON.stringify(updated));
          setNotifications(updated);
        }
      } catch (err) {
        console.error(err);
      }
    }

    if (activeToast && activeToast.id === notif.id) {
      setActiveToast(null);
    }

    // Automatically navigate filters
    setSelectedCategory(notif.category);
    setSearchQuery(notif.productName);
    setShowNotifications(false);
  };

  const handleMarkSingleRead = (id: string) => {
    const dataStr = localStorage.getItem('tokenpay_notifications');
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        if (Array.isArray(parsed)) {
          const updated = parsed.map(n => n.id === id ? { ...n, read: true } : n);
          localStorage.setItem('tokenpay_notifications', JSON.stringify(updated));
          setNotifications(updated);
        }
      } catch (err) {
        console.error(err);
      }
    }
    if (activeToast && activeToast.id === id) {
      setActiveToast(null);
    }
  };

  const handleMarkAllRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem('tokenpay_notifications', JSON.stringify(updated));
    setNotifications(updated);
    setActiveToast(null);
  };

  const handleClearAllNotifications = () => {
    localStorage.setItem('tokenpay_notifications', JSON.stringify([]));
    setNotifications([]);
    setActiveToast(null);
  };

  const handleCloseToast = () => {
    if (activeToast) {
      handleMarkSingleRead(activeToast.id);
    }
    setActiveToast(null);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchItems();
  };

  const filteredProducts = products.filter(p => {
    const categoryMatch = selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();
    const searchMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  // Count total quantity of items in cart for badge
  const cartBadgeCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 select-none overflow-y-auto animate-fadeIn">
      {/* Top Navigation Bar Component - Redesigned Header */}
      <div className="sticky top-0 z-10 bg-zinc-900 border-b border-zinc-800 backdrop-blur-md px-5 py-3 flex justify-center">
        <div className="w-full deals-row">
          {/* Left Branding */}
          <div className="discounted-badge bg-zinc-850 border border-zinc-800 text-white font-extrabold">
            <span className="font-display">Discounted Deals</span>
            <span className="item-count text-zinc-400">({filteredProducts.length} items)</span>
          </div>

          {/* Right Group: Visual Role Badge & Notifications Bell */}
          <div className="flex items-center gap-3">
            {/* Use role badge visually as requested */}
            <span className="nav-role-badge">
              CUSTOMER
            </span>

            {/* Notifications Bell Button [🔔] */}
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="customer-header-icon-btn relative cursor-pointer"
              title="Bargain Notifications"
            >
              <Bell className={`text-orange-500 drop-shadow-[0_0_6px_rgba(16,185,129,0.45)] ${notifications.some(n => !n.read) ? 'animate-pulse' : ''}`} />
              {notifications.some(n => !n.read) && (
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
              )}
            </button>

            {/* Shopping Cart Button [🛒] */}
            <button
              onClick={onNavigateToCart}
              className="customer-header-icon-btn relative cursor-pointer"
              title="My Shopping Cart"
            >
              <ShoppingCart className="text-emerald-400 w-5 h-5" />
              {cartBadgeCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#10B981] text-[9.5px] font-black text-zinc-950 font-mono shadow-md animate-pulse">
                  {cartBadgeCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Notification Center Expandable Drawer Panel */}
      {showNotifications && (
        <div className="mx-5 mt-3 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl relative shadow-2xl animate-fadeIn z-20">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-1.5 text-white">
              <Bell className="w-4 h-4 text-orange-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[10px]">
                Bargain Notifications Feed
              </h3>
              {notifications.some(n => !n.read) && (
                <span className="text-[9px] bg-orange-950 text-orange-400 border border-orange-500/15 px-1.5 py-0.5 rounded font-bold font-mono">
                  {notifications.filter(n => !n.read).length} NEW
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleMarkAllRead}
                className="text-[9px] text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                Mark all read
              </button>
              <span className="text-zinc-750 text-[10px]">•</span>
              <button
                onClick={handleClearAllNotifications}
                className="text-[9px] text-red-400 font-bold hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto mt-1.5 divide-y divide-zinc-850/50 no-scrollbar">
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 text-xs">
                No recent discount notifications. Check back when vendors upload new products!
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleViewNotification(notif)}
                  className={`py-3 flex gap-3 cursor-pointer select-none transition-all duration-150 rounded px-1.5 -mx-1.5 ${
                    notif.read ? 'opacity-50 hover:bg-zinc-850/30' : 'bg-orange-500/5 hover:bg-orange-500/10'
                  }`}
                >
                  <div className="p-2 h-9 w-9 bg-zinc-950 border border-zinc-805 text-orange-400 rounded-lg shrink-0 flex flex-col items-center justify-center font-mono font-black text-[11px] relative leading-none select-none">
                    <span>{notif.discountPercent}%</span>
                    <span className="text-[6px] text-zinc-500 font-bold uppercase mt-0.5">OFF</span>
                    {!notif.read && (
                      <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-orange-500 rounded-full"></span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline gap-1">
                      <h4 className="text-xs font-extrabold text-white truncate">
                        {notif.productName}
                      </h4>
                      <span className="text-[8px] text-zinc-455 font-mono">
                        {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-[10px] text-zinc-400 leading-normal mt-0.5">
                      New stock listed under <strong className="text-zinc-300">{notif.category}</strong>! Only <strong className="text-orange-400 font-mono font-bold">K{notif.discountedPrice.toFixed(2)}</strong> (was K{notif.originalPrice.toFixed(2)})!
                    </p>

                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[8px] bg-zinc-950 border border-zinc-800 text-zinc-450 px-1 py-0.5 rounded font-semibold uppercase tracking-wider">
                        {notif.category}
                      </span>
                      {!notif.read && (
                        <span className="text-[8px] text-orange-400 font-bold flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5 text-orange-500 animate-pulse" />
                          <span>NEW OFFERS</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Real-time Toast Flash Banner Alert */}
      {activeToast && (
        <div className="mx-5 mt-4 p-3.5 bg-zinc-900 border border-orange-500/30 rounded-xl relative shadow-lg animate-fadeIn overflow-hidden flex items-start gap-3">
          <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
          <div className="p-2 bg-orange-500/10 rounded-lg text-orange-400 mt-0.5 shrink-0 animate-bounce">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[9px] uppercase font-bold tracking-wider bg-orange-950 text-orange-400 px-1.5 py-0.5 border border-orange-500/20 rounded font-mono">
                🔥 NEW BARGAIN LISTED!
              </span>
              <span className="text-[9px] text-zinc-500 font-mono font-bold">
                {new Date(activeToast.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h4 className="text-xs font-bold text-white mt-1">
              {activeToast.productName} is now <span className="text-orange-400 font-black">{activeToast.discountPercent}% OFF</span>!
            </h4>
            <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
              Fresh stock uploaded under category <strong className="text-zinc-300 font-semibold">{activeToast.category}</strong>. Pay only K{activeToast.discountedPrice.toFixed(2)} list value!
            </p>
            <div className="flex gap-2.5 mt-2.5">
              <button
                onClick={() => handleViewNotification(activeToast)}
                className="px-3 py-1.5 bg-orange-500 hover:opacity-90 text-zinc-950 text-[10px] font-extrabold rounded cursor-pointer transition-all"
              >
                Snag This Deal
              </button>
              <button
                onClick={() => handleMarkSingleRead(activeToast.id)}
                className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 text-[10px] font-bold rounded cursor-pointer transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
          <button
            onClick={handleCloseToast}
            className="absolute top-3 right-3 p-1 text-zinc-500 hover:text-white rounded transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Welcome banner if user is logged in - Geometric Balance Card variant */}
      <div className="mx-5 my-4 p-5 rounded-2xl bg-gradient-to-tr from-[#1A1A1C] to-[#0D0D0E] border border-zinc-800 text-white shadow-sm relative overflow-hidden">
        <div className="relative z-10">
          <span className="text-[10px] tracking-wider uppercase bg-orange-950 text-orange-400 px-2 py-0.5 rounded border border-orange-500/15 font-bold">
            Eco Savings Hub
          </span>
          <h3 className="text-lg font-extrabold font-display leading-tight mt-2">
            Hi, {user?.name || 'Customer'}!
          </h3>
          <p className="text-xs text-zinc-400 leading-snug mt-1.5 max-w-xs">
            Save up to 50% on food items close to expiry and earn rewards!
          </p>
          <div className="mt-3 text-xs font-mono bg-orange-950 text-orange-400 border border-orange-500/20 rounded py-1 px-2.5 inline-block">
            Wallet Balance: K{wallet?.balance?.toFixed(2) || '0.00'}
          </div>
        </div>
        <div className="absolute right-[-10px] bottom-[-15px] opacity-10 pointer-events-none">
          <Wallet className="w-24 h-24 rotate-12 text-orange-500" />
        </div>
      </div>

      {/* Standard Categories and Search Inputs */}
      <div className="px-5 space-y-3">
        {/* Search Input bar */}
        <div className="flex gap-2.5">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search deals (e.g., apples, dairy)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Categories slider */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-all shrink-0 border ${
                selectedCategory === cat
                  ? 'bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-500/10'
                  : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Refresh Indicator / loader */}
      <div className="flex justify-between items-center px-5 mt-4">
        <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest text-[10px]">
          Live Offers
        </h4>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="text-xs text-orange-500 hover:text-orange-600 flex items-center gap-1 transition-all"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main product catalog display */}
      <div className="flex-1 px-5 py-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">Loading hot food deals...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-850/50 rounded-3xl p-8 py-16 text-center">
            <div className="w-14 h-14 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center text-zinc-400 dark:text-zinc-600 mb-4">
              <EyeOff className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">No Discounted Products</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs leading-relaxed">
              Check back later for great deals on products near expiry
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map(product => {
              const disc = getDiscountDetails(product.expiryDate);
              const hasDiscount = disc.discount > 0;
              const discountedPrice = parseFloat((product.originalPrice * (1 - disc.discount)).toFixed(2));

              return (
                <div
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden hover:border-orange-500/40 hover:shadow-lg transition-all relative cursor-pointer group"
                >
                  {/* Product Image */}
                  <div className="relative h-44 bg-[#0a0a0b] flex items-center justify-center overflow-hidden border-b border-zinc-855/30">
                    <span className="text-6xl select-none transform group-hover:scale-110 transition-transform duration-300 filter drop-shadow">
                      {product.imageUrl && !product.imageUrl.startsWith('http') ? product.imageUrl : getProductEmoji(product.name, product.category)}
                    </span>
                    
                    {/* Days to expiry visual countdown bar */}
                    <div className="absolute bottom-0 inset-x-0 h-1 bg-zinc-800">
                      <div 
                        className={`h-full ${disc.discount >= 0.5 ? 'bg-[#EF4444]' : disc.discount >= 0.2 ? 'bg-[#F59E0B]' : 'bg-[#10B981]'}`}
                        style={{ width: `${Math.max(10, Math.min(100, Math.max(1, 10 - (disc.discount * 15)) * 10))}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Card Info Details */}
                  <div className="p-4 flex flex-col flex-1 gap-1 bg-zinc-900">
                    <h3 className="text-sm font-semibold text-white line-clamp-1 leading-snug group-hover:text-orange-450 transition-colors">
                      {product.name}
                    </h3>
                    
                    {/* Stock indicator */}
                    <p className="text-[10px] text-zinc-400 mt-0.5 font-medium flex items-center gap-1">
                      <span>In Store: {product.quantity} units</span>
                      <span>•</span>
                      <span>Expires: {product.expiryDate}</span>
                    </p>

                    {/* Pricing section */}
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-orange-500 font-display font-mono">
                        K{discountedPrice.toFixed(2)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-zinc-450 line-through font-medium font-mono">
                          K{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* Add to Cart button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product);
                        setCartSuccessMessage(`Added ${product.name} to Cart!`);
                        setTimeout(() => setCartSuccessMessage(null), 2500);
                      }}
                      disabled={product.quantity <= 0}
                      className={`mt-3 w-full py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 ${
                        product.quantity <= 0
                          ? 'bg-zinc-950 text-zinc-500 cursor-not-allowed border border-zinc-800'
                          : 'bg-[#10B981] hover:opacity-90 text-zinc-950 font-extrabold'
                      }`}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{product.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
