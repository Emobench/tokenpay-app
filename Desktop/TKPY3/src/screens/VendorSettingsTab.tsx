import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWallet } from '../contexts/WalletContext';
import { 
  CreditCard, Check, ShieldCheck, 
  SlidersHorizontal, LogOut, Store
} from 'lucide-react';

interface VendorSettingsTabProps {
  onClose: () => void;
}

export const VendorSettingsTab: React.FC<VendorSettingsTabProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const { wallet } = useWallet();

  // Shop Details states persisted in localStorage with friendly fallbacks
  const [shopName, setShopName] = useState(() => localStorage.getItem('tokenpay_shop_name') || 'M-Kab Shopping Hub');
  const [shopAddress, setShopAddress] = useState(() => localStorage.getItem('tokenpay_shop_address') || 'Plot 45, Great East Road');
  const [storeLocation, setStoreLocation] = useState(() => localStorage.getItem('tokenpay_store_location') || 'Lusaka Central');
  const [shopPhone, setShopPhone] = useState(() => localStorage.getItem('tokenpay_shop_phone') || '+260 966 987654');
  const [businessHours, setBusinessHours] = useState(() => localStorage.getItem('tokenpay_business_hours') || 'Mon-Sat 8am-8pm');
  const [shopDetailsSaved, setShopDetailsSaved] = useState(false);

  // Handle Save Shop Details
  const handleSaveShopDetails = () => {
    localStorage.setItem('tokenpay_shop_name', shopName);
    localStorage.setItem('tokenpay_shop_address', shopAddress);
    localStorage.setItem('tokenpay_store_location', storeLocation);
    localStorage.setItem('tokenpay_shop_phone', shopPhone);
    localStorage.setItem('tokenpay_business_hours', businessHours);
    setShopDetailsSaved(true);
    setTimeout(() => setShopDetailsSaved(false), 2000);
  };

  const displayBalance = wallet?.balance !== undefined 
    ? `K ${parseFloat(String(wallet.balance)).toLocaleString(undefined, { minimumFractionDigits: 2 })}` 
    : 'K 0.00';

  return (
    <div className="absolute inset-0 z-[120] bg-[#0f172a] text-white flex flex-col font-sans select-none overflow-hidden max-h-screen">
      {/* Embedded Responsive and Brand Styled Core Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .settings-card {
          background-color: #1e293b;
          border: 1px solid #334155;
          border-radius: 0.75rem;
          padding: 1.25rem;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .settings-card:hover {
          border-color: #10b981;
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.15);
        }
        .interactive-tx-item {
          transition: all 0.2s ease-in-out;
        }
        .interactive-tx-item:hover {
          background-color: #1e293b;
          border-color: #10b981;
        }
        .glow-button {
          transition: all 0.3s ease;
          border-color: rgba(16, 185, 129, 0.4);
        }
        .glow-button:hover {
          border-color: #10b981;
          box-shadow: 0 0 12px rgba(16, 185, 129, 0.3);
          color: #ffffff;
        }
        .glow-button-primary {
          background-color: #10b981;
          color: #0f172a;
          transition: all 0.3s ease;
        }
        .glow-button-primary:hover {
          background-color: #34d399;
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.4);
        }

        /* Mobile specific style override specs explicitly followed */
        @media (max-width: 480px) {
          .settings-container {
            padding: 12px !important;
          }
          .settings-card {
            padding: 16px !important;
            margin-bottom: 12px !important;
          }
          .two-column-layout {
            flex-direction: column !important;
            gap: 16px !important;
          }
          header h1 {
            font-size: 14px !important;
          }
          .text-2xl {
            font-size: 1.25rem !important; /* 20px on mobile */
          }
          .text-base {
            font-size: 0.875rem !important; /* 14px on mobile */
          }
          p, span, label, input {
            font-size: 13px !important;
          }
          .text-[9px], .text-[10px], .text-[8px] {
            font-size: 10px !important;
          }
        }
      `}} />

      {/* Header element - fixed top line */}
      <header className="px-4 py-3 border-b border-slate-800 bg-[#0f172a] shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3 w-full">
          <button 
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-[#1e293b] text-slate-350 hover:text-white hover:border-[#10b981] hover:shadow-[0_0_8px_rgba(16,185,129,0.25)] transition-all duration-200 cursor-pointer text-xs font-mono font-bold shrink-0"
            title="Close vendor settings"
          >
            <span className="text-xs font-sans font-black">←</span>
            <span>Back</span>
          </button>
          
          <div className="h-4 w-px bg-slate-800"></div>
          
          <h1 className="text-sm font-black tracking-wider uppercase font-mono text-white flex items-center gap-1.5 truncate">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
            <span>Vendor Settings</span>
          </h1>
        </div>
      </header>

      {/* Main Content Space - Scrollable */}
      <div className="flex-1 overflow-y-auto bg-[#0f172a] settings-container p-4 space-y-4 scroll-smooth">
        <div className="w-full max-w-lg mx-auto space-y-4">
          
          {/* Section 1: ACCOUNT INFORMATION */}
          <div id="account-info-section" className="settings-card relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950">
            {/* Minimal pattern backdrop element */}
            <div className="absolute right-0 bottom-0 opacity-5 select-none pointer-events-none transform translate-y-1/3 translate-x-1/3">
              <CreditCard className="w-48 h-48 text-[#10b981]" />
            </div>

            <div className="flex items-center justify-between mb-3 border-b border-slate-800/60 pb-1.5">
              <span className="text-[10px] font-mono tracking-widest text-[#10b981] font-black uppercase">
                Account Information
              </span>
              <ShieldCheck className="w-4 h-4 text-[#10b981] shrink-0" />
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Account Name</span>
                <p className="text-sm font-bold text-white tracking-tight">{user?.name || 'Emmanuel Mwansa'}</p>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Account Number</span>
                <p className="text-xs font-mono text-slate-200 tracking-wider">TP-2026-VD-9948</p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Account Balance</span>
                  <p className="text-xl font-mono text-white font-black tracking-tight">{displayBalance}</p>
                </div>
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                  Zambian Kwacha
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: SHOP PROFILE PARAMETERS */}
          <div id="shop-profile-section" className="settings-card">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2">
              <Store className="w-4 h-4 text-[#10b981] shrink-0" />
              <h3 className="text-xs font-mono font-black text-slate-200 uppercase tracking-wider">
                Shop Profile Parameters
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-widest mb-1">
                  Shop Name
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Enter shop name"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-widest mb-1">
                  Store Physical Address
                </label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder="Enter shop address"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] font-mono uppercase text-slate-400 tracking-widest mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={storeLocation}
                    onChange={(e) => setStoreLocation(e.target.value)}
                    placeholder="e.g. Lusaka Central"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-[#10b981]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-mono uppercase text-slate-400 tracking-widest mb-1">
                    Hours of operation
                  </label>
                  <input
                    type="text"
                    value={businessHours}
                    onChange={(e) => setBusinessHours(e.target.value)}
                    placeholder="e.g. Mon-Sat 8am-8pm"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-[#10b981]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-widest mb-1">
                  Hotline Contact Phone
                </label>
                <input
                  type="text"
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#10b981] font-mono"
                />
              </div>

              <button
                onClick={handleSaveShopDetails}
                className="w-full py-2 px-4 font-mono font-black text-xs uppercase tracking-widest rounded-lg transition-all glow-button-primary cursor-pointer mt-1 flex items-center justify-center gap-1.5"
              >
                {shopDetailsSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Details Persisted</span>
                  </>
                ) : (
                  <span>Save Shop Details</span>
                )}
              </button>
            </div>
          </div>

          {/* Quick interactive profile controllers */}
          <div className="flex gap-2.5">
            <button
              onClick={logout}
              className="w-full py-2.5 px-3 rounded-lg border border-red-900 bg-red-950/10 hover:bg-red-950/25 text-red-400 text-[10px] uppercase tracking-widest font-mono font-black cursor-pointer transition-all flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Term Signout</span>
            </button>
          </div>

          {/* Secure lock footer note */}
          <div className="py-3 text-center">
            <p className="text-[9px] font-mono uppercase tracking-wider text-slate-600">
              Symmetric Proof of Trade Ledger Core
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
