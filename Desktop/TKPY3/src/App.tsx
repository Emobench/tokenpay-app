import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WalletProvider, useWallet } from './contexts/WalletContext';
import { CartProvider } from './contexts/CartContext';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { CustomerHomeScreen } from './screens/CustomerHomeScreen';
import { CustomerDashboardScreen } from './screens/CustomerDashboardScreen';
import { CustomerSettingsScreen } from './screens/CustomerSettingsScreen';
import { WalletScreen } from './screens/WalletScreen';
import { CartScreen } from './screens/CartScreen';
import { VendorDashboardScreen } from './screens/VendorDashboardScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { SettingsDrawer } from './components/SettingsDrawer';
import { MobileCheckout } from './pages/mobile-checkout';
import { notificationService } from './services/notificationService';
import { Product } from './types';
import { testConnection, fetchProducts } from './services/supabase';
import { 
  Home as HomeIcon, Tag as TagIcon, Wallet as WalletIcon, 
  ShoppingCart as CartIcon, User as UserIcon
} from 'lucide-react';

// Shell routing controller 
const AppContainer: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<'home' | 'deals' | 'wallet' | 'cart' | 'profile-settings' | 'product-detail' | 'login' | 'register' | 'mobile-checkout'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Setup login listener to make sure every login starts from the home page
  const userUid = user?.uid;
  const userRole = user?.role;

  useEffect(() => {
    if (userUid && userRole === 'customer') {
      setCurrentScreen((prev) => {
        if (prev === 'mobile-checkout') return prev;
        return 'home';
      });
    }
  }, [userUid, userRole]);

  // Setup QR code query router bootstrap
  useEffect(() => {
    // Request permission for push notifications on load
    notificationService.requestPermission();

    const params = new URLSearchParams(window.location.search);
    const currentPage = params.get('page');
    if (currentPage === 'mobile-checkout' || window.location.pathname.includes('/mobile-checkout')) {
      setCurrentScreen('mobile-checkout');
    }
  }, []);

  // One-time simulator cleanup to guarantee start balance is zero (0) and no seeded inventory
  useEffect(() => {
    const isCleared = localStorage.getItem('tokenpay_simulator_init_v3');
    if (!isCleared) {
      localStorage.removeItem('tokenpay_mock_wallets');
      localStorage.removeItem('tokenpay_mock_products');
      // Also clear any cached carts
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('tokenpay_cart_')) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      localStorage.setItem('tokenpay_simulator_init_v3', 'true');
    }
  }, []);

  // Test Supabase connection on app load (non-blocking)
  useEffect(() => {
    testConnection();
    // Fire-and-forget product fetch for debugging
    fetchProducts();
  }, []);

  // Set page title to match app branding
  useEffect(() => {
    document.title = 'TokenPay | Save on Expiring Deals';
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950 text-white font-medium select-none">
        <div className="flex flex-col items-center">
          <div className="relative w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center animate-spin mb-3">
            <span className="h-4 w-4 bg-white rounded-full"></span>
          </div>
          <p className="text-xs text-zinc-400 font-mono">Initializing TokenPay...</p>
        </div>
      </div>
    );
  }

  // Choose sub-view depending on session status
  const renderMockPhoneContent = () => {
    if (currentScreen === 'mobile-checkout') {
      return <MobileCheckout />;
    }

    if (!user) {
      if (currentScreen === 'register') {
        return <RegisterScreen onNavigateToLogin={() => setCurrentScreen('login')} />;
      }
      return <LoginScreen onNavigateToRegister={() => setCurrentScreen('register')} />;
    }

    if (user.role === 'vendor') {
      return <VendorDashboardScreen onOpenSettings={() => setIsSettingsOpen(true)} />;
    }

    // Customer Views
    switch (currentScreen) {
      case 'deals':
        return (
          <CustomerHomeScreen 
            onNavigateToCart={() => setCurrentScreen('cart')}
            onNavigateToWallet={() => setCurrentScreen('wallet')}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              setCurrentScreen('product-detail');
            }}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        );
      case 'wallet':
        return <WalletScreen onBack={() => setCurrentScreen('home')} />;
      case 'cart':
        return (
          <CartScreen 
            onBack={() => setCurrentScreen('home')} 
            onNavigateToWallet={() => setCurrentScreen('wallet')}
          />
        );
      case 'profile-settings':
        return (
          <CustomerSettingsScreen 
            onOpenGlobalSettings={() => setIsSettingsOpen(true)}
          />
        );
      case 'product-detail':
        return selectedProduct ? (
          <ProductDetailScreen
            product={selectedProduct}
            onBack={() => setCurrentScreen('deals')}
            onNavigateToCart={() => setCurrentScreen('cart')}
          />
        ) : (
          <CustomerDashboardScreen 
            onNavigateToDeals={() => setCurrentScreen('deals')}
            onNavigateToWallet={() => setCurrentScreen('wallet')}
            onNavigateToCart={() => setCurrentScreen('cart')}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              setCurrentScreen('product-detail');
            }}
          />
        );
      case 'home':
      default:
        return (
          <CustomerDashboardScreen 
            onNavigateToDeals={() => setCurrentScreen('deals')}
            onNavigateToWallet={() => setCurrentScreen('wallet')}
            onNavigateToCart={() => setCurrentScreen('cart')}
            onSelectProduct={(p) => {
              setSelectedProduct(p);
              setCurrentScreen('product-detail');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-all duration-300 dark bg-zinc-950 text-zinc-150 relative">
      <div className={`flex-1 flex flex-col overflow-hidden relative ${user && user.role === 'customer' && currentScreen !== 'mobile-checkout' ? 'pb-padded-tabbar' : ''}`}>
        {renderMockPhoneContent()}
        {user && user.role === 'customer' && currentScreen !== 'mobile-checkout' && (
          <div className="mobile-bottom-tab-bar">
            <button
              onClick={() => {
                setSelectedProduct(null);
                setCurrentScreen('home');
              }}
              className={`bottom-tab-item ${currentScreen === 'home' ? 'active' : ''}`}
              title="Home Hub"
            >
              <HomeIcon />
              <span className="bottom-tab-label font-sans">Home</span>
            </button>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setCurrentScreen('deals');
              }}
              className={`bottom-tab-item ${currentScreen === 'deals' || currentScreen === 'product-detail' ? 'active' : ''}`}
              title="Discounted Deals"
            >
              <TagIcon />
              <span className="bottom-tab-label font-sans">Deals</span>
            </button>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setCurrentScreen('wallet');
              }}
              className={`bottom-tab-item ${currentScreen === 'wallet' ? 'active' : ''}`}
              title="My Wallet"
            >
              <WalletIcon />
              <span className="bottom-tab-label font-sans">Wallet</span>
            </button>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setCurrentScreen('cart');
              }}
              className={`bottom-tab-item ${currentScreen === 'cart' ? 'active' : ''}`}
              title="My Cart"
            >
              <CartIcon />
              <span className="bottom-tab-label font-sans">Cart</span>
            </button>
            <button
              onClick={() => {
                setSelectedProduct(null);
                setCurrentScreen('profile-settings');
              }}
              className={`bottom-tab-item ${currentScreen === 'profile-settings' ? 'active' : ''}`}
              title="Profile Settings"
            >
              <UserIcon />
              <span className="bottom-tab-label font-sans">Profile</span>
            </button>
          </div>
        )}
        <SettingsDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <WalletProvider>
        <CartProvider>
          <AppContainer />
        </CartProvider>
      </WalletProvider>
    </AuthProvider>
  );
}
