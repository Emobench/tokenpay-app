import React, { useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, User, Lock, Phone, Store, MapPin, AlertCircle, Leaf } from 'lucide-react';

interface RegisterScreenProps {
  onNavigateToLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onNavigateToLogin }) => {
  const { register } = useAuth();
  const formEndRef = useRef<HTMLDivElement>(null);
  
  // Field States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'customer' | 'vendor'>('customer');
  
  // Vendor specific fields
  const [shopName, setShopName] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  
  // UI States
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Core Validations
    if (!name.trim()) {
      setError('Full Name is required');
      return;
    }
    if (!email.trim()) {
      setError('Email Address is required');
      return;
    }
    if (!password) {
      setError('Password is required');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Role-based Validations
    if (role === 'vendor') {
      if (!shopName.trim()) {
        setError('Shop Name is required for vendors');
        return;
      }
      if (!shopPhone.trim()) {
        setError('Shop Phone Number is required for vendors');
        return;
      }
    }

    setError('');
    setLoading(true);

    try {
      // Store Vendor profile details in localStorage to match settings/dash sync
      if (role === 'vendor') {
        localStorage.setItem('tokenpay_shop_name', shopName);
        localStorage.setItem('tokenpay_shop_phone', shopPhone);
        if (shopAddress.trim()) {
          localStorage.setItem('tokenpay_shop_address', shopAddress);
        }
      }

      const success = await register(email, name, role);
      if (!success) {
        setError('Registration failed. Please try a different email or click back to Log In.');
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected registration error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 p-6 select-none animate-fadeIn overflow-y-auto h-full">
      <div id="signup-card" className="w-full max-w-[400px] mx-auto space-y-5">
        
        {/* Top Brand Logo - Identical to Login Page */}
        <div className="flex flex-col items-center justify-center pt-4 pb-2 text-center">
          <div className="relative flex items-center justify-center w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-xl mb-4">
            <Leaf className="w-8 h-8 text-orange-500 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-display">
            Token<span className="text-orange-551">Pay</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xs text-center">
            Create your account
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-505 text-zinc-500 pointer-events-none">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                placeholder="e.g. Emmanuel Mwansa"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
              />
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-505 text-zinc-500 pointer-events-none">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                placeholder="e.g. emmanuel@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-505 text-zinc-500 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
              Confirm Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-505 text-zinc-500 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
              />
            </div>
          </div>

          {/* Role selector */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-1">
              Choose Account Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`py-3 px-4 rounded-[12px] text-xs font-bold transition-all duration-200 cursor-pointer ${
                  role === 'customer'
                    ? 'bg-orange-500 text-zinc-950 font-extrabold shadow-sm'
                    : 'bg-zinc-900 hover:bg-zinc-850 text-zinc-400 border border-zinc-800'
                }`}
              >
                Customer
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setRole('vendor');
                  setTimeout(() => {
                    formEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                  }, 120);
                }}
                className={`py-3 px-4 rounded-[12px] text-xs font-bold transition-all duration-200 cursor-pointer ${
                  role === 'vendor'
                    ? 'bg-orange-500 text-zinc-950 font-extrabold shadow-sm'
                    : 'bg-zinc-900 hover:bg-zinc-850 text-zinc-400 border border-zinc-800'
                }`}
              >
                Vendor
              </button>
            </div>
          </div>

          {/* CONDITIONAL VENDOR FIELDS (Show when Vendor is selected) */}
          {role === 'vendor' && (
            <div className="space-y-4 pt-3 border-t border-dashed border-zinc-800/80 animate-fadeIn">
              
              {/* Shop Name */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-orange-500 uppercase tracking-widest pl-1">
                  Shop Name *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-orange-500/60 pointer-events-none">
                    <Store className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M-Kab Shopping Hub"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

              {/* Shop Phone Number */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-orange-500 uppercase tracking-widest pl-1">
                  Shop Phone Number *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-orange-500/60 pointer-events-none">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +260 966 987654"
                    value={shopPhone}
                    onChange={(e) => setShopPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

              {/* Optional Shop Address */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-orange-400 uppercase tracking-widest pl-1">
                  Shop Address (Optional)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-orange-400/60 pointer-events-none">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="e.g. Plot 45, Great East Road"
                    value={shopAddress}
                    onChange={(e) => setShopAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-[12px] text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

            </div>
          )}

          {/* Validation Error Banner */}
          {error && (
            <div className="p-3 bg-red-950/20 border border-red-500/25 rounded-[12px] text-xs text-red-400 leading-relaxed font-mono">
              {error}
            </div>
          )}

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-[14px] bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-zinc-950 font-extrabold rounded-[12px] text-xs transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider mt-4"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Create Account'
            )}
          </button>

          <div ref={formEndRef} />
        </form>

        {/* Footer/Navigation Route */}
        <div className="pt-2 text-center text-xs">
          <p className="text-zinc-400 font-medium">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="text-orange-500 font-extrabold hover:underline cursor-pointer"
            >
              Log In
            </button>
          </p>
        </div>

      </div>
    </div>
  );
};
