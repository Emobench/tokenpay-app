import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, Leaf } from 'lucide-react';

interface LoginScreenProps {
  onNavigateToRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigateToRegister }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // start password empty too
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email');
      return;
    }
    setError('');
    setLoading(true);
    const success = await login(email);
    setLoading(false);
    if (!success) {
      setError('Login failed. Please verify your email.');
    }
  };



  return (
    <div className="flex flex-col flex-1 bg-zinc-950 p-6 select-none animate-fadeIn justify-center">
      {/* Top Brand Logo */}
      <div className="flex flex-col items-center justify-center pt-8 pb-6 text-center">
        <div className="relative flex items-center justify-center w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-xl mb-4">
          <Leaf className="w-8 h-8 text-orange-500 animate-pulse" />
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight font-display">
          Token<span className="text-orange-551">Pay</span>
        </h1>
        <p className="text-xs text-zinc-400 mt-1 max-w-xs text-center">
          Welcome
        </p>
      </div>

      {/* Main Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <Mail className="w-4 h-4" />
            </span>
            <input
              type="email"
              placeholder="e.g. customer@tokenpay.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Password
            </label>
            <span className="text-[10px] text-zinc-500 cursor-not-allowed uppercase">Forgot?</span>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-800 text-white rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all font-mono"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-950/20 border border-red-500/25 rounded-lg text-xs text-red-400 leading-relaxed font-mono">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-zinc-950 font-extrabold rounded-lg text-xs transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider mt-2"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-xs text-zinc-400">
          First time here?{' '}
          <button
            onClick={onNavigateToRegister}
            className="text-orange-500 font-bold hover:underline cursor-pointer"
          >
            Create an Account
          </button>
        </p>
      </div>
    </div>
  );
};
