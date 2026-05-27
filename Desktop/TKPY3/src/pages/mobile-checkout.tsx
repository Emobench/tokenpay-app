import React, { useEffect, useState } from 'react';
import { api, getDiscountDetails, getProductEmoji } from '../services/api';
import { Product } from '../types';
import { 
  CreditCard, Calendar, User, ArrowLeft, ShieldCheck, 
  CheckCircle, Coins, Sparkles, Building, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export const MobileCheckout: React.FC = () => {
  const [productId, setProductId] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  // Stripe form fields
  const [cardName, setCardName] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [orderConfirm, setOrderConfirm] = useState<any | null>(null);

  // Parse product ID from url
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('productId');
    setProductId(id);

    if (id) {
      api.getProduct(id)
        .then((prod) => {
          setProduct(prod);
          setLoading(false);
        })
        .catch((err) => {
          console.error('[MobileCheckout] Failed to fetch scanned product:', err);
          setError('Scanned product was not found in TokenPay active inventory.');
          setLoading(false);
        });
    } else {
      setError('No product payload found in this QR code.');
      setLoading(false);
    }
  }, []);

  const handleStripePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
      alert('Please fill out all Stripe card details');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      // Calculate individual pricing discount particulars
      const discountInfo = getDiscountDetails(product.expiryDate);
      const discountRate = discountInfo.discount;
      const unitPrice = parseFloat((product.originalPrice * (1 - discountRate)).toFixed(2));

      // Simulate API checkout
      const mockUserId = localStorage.getItem('tokenpay_auth_user_id') || 'guest_user';
      const checkoutRes = await api.checkout({
        userId: mockUserId,
        total: unitPrice,
        useTokens: false,
        tokensUsed: 0,
        items: [{
          productId: product.id,
          name: product.name,
          quantity: 1,
          price: unitPrice
        }]
      });

      if (checkoutRes.success) {
        setOrderConfirm({
          orderId: checkoutRes.orderId,
          productName: product.name,
          productCategory: product.category,
          price: unitPrice,
          pointsEarned: Math.floor(unitPrice / 10) || 1,
          storeLocation: product.location || 'Lusaka Central'
        });
      } else {
        setError('Checkout was declined. Please verify your Stripe credentials or card limit.');
      }
    } catch (err: any) {
      console.error('[MobileCheckout] stripe checkout exception:', err);
      setError(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const cleanCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardNumber(cleanCardNumber(e.target.value));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    setCardExpiry(value.substring(0, 5));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setCardCvv(value.substring(0, 3));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-center items-center p-6 select-none font-sans">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent animate-spin rounded-full mb-3" />
        <span className="text-xs text-zinc-400 font-mono">Initializing Mobile Terminal...</span>
      </div>
    );
  }

  if (orderConfirm) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center p-6 font-sans select-none">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-805 rounded-3xl p-6 text-center space-y-6 shadow-2xl relative overflow-hidden">
          
          {/* Wave Accent Background Deco */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600" />

          {/* Icon Badge */}
          <div className="w-16 h-16 bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-md">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-white leading-tight font-display">
              Payment Completed!
            </h2>
            <p className="text-xs text-zinc-400">
              Your product has been purchased and marked down from inventory successfully!
            </p>
          </div>

          {/* Receipt Content Card */}
          <div className="bg-[#0a0a0b] border border-zinc-850 rounded-2xl p-5 space-y-4 text-left">
            <div className="flex justify-between items-center text-[11px] font-mono text-zinc-550 border-b border-zinc-900 pb-2">
              <span>RECEIPT NUMBER</span>
              <span className="text-white font-black">{orderConfirm.orderId}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-zinc-900 select-none rounded-xl border border-zinc-800 flex items-center justify-center text-lg shadow">
                {getProductEmoji(orderConfirm.productName, orderConfirm.productCategory)}
              </div>
              <div>
                <h4 className="text-xs font-black text-white font-sans">{orderConfirm.productName}</h4>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">
                  {orderConfirm.productCategory}
                </p>
              </div>
            </div>

            <div className="border-t border-zinc-900 pt-3 space-y-2 text-[11px]">
              <div className="flex justify-between text-zinc-400">
                <span>Payment Method</span>
                <span className="text-white font-medium font-mono">Stripe Credit Card</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Pickup Location</span>
                <span className="text-white font-medium flex items-center gap-1">
                  <Building className="w-3 h-3 text-orange-400" />
                  <span>{orderConfirm.storeLocation}</span>
                </span>
              </div>
              <div className="flex justify-between text-zinc-400 pt-1 border-t border-zinc-900/60 font-mono">
                <span className="font-bold text-zinc-350">Stripe Charged</span>
                <span className="text-orange-400 font-extrabold text-sm">ZMW {orderConfirm.price.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Loyalty reward points banner */}
          <div className="bg-orange-500/10 border border-orange-550/25 p-4 rounded-2xl flex items-center gap-3 text-left">
            <div className="p-2 bg-orange-550/20 text-orange-400 rounded-lg shrink-0">
              <Coins className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-black tracking-wider text-orange-400 font-mono block">Loyalty Points Added!</span>
              <span className="text-xs text-white block">
                You earned <strong className="text-orange-400 font-bold font-mono">+{orderConfirm.pointsEarned}</strong> token points in your TokenPay rewards wallet.
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                // Return back to main screens
                window.location.href = window.location.origin;
              }}
              className="w-full py-3 bg-zinc-800 border border-zinc-700 hover:bg-zinc-750 text-white text-xs font-black rounded-xl transition-all uppercase tracking-wider cursor-pointer"
            >
              Done & Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center p-5 font-sans">
      <div className="w-full max-w-sm bg-zinc-900 border border-zinc-805 rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Banner with header context */}
        <div className="p-5 bg-gradient-to-r from-orange-550/10 via-orange-500/5 to-zinc-900 border-b border-zinc-850 flex items-center gap-3">
          <button
            onClick={() => {
              window.location.href = window.location.origin;
            }}
            className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="text-[8px] font-black text-orange-400 uppercase tracking-widest font-mono block">Scanned QR Code Terminal</span>
            <h2 className="text-sm font-black text-white font-sans uppercase">Stripe Checkout</h2>
          </div>
        </div>

        {error ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-red-950/30 text-red-500 border border-red-500/25 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <p className="text-xs text-zinc-400 font-medium leading-relaxed">
              {error}
            </p>
            <button
              onClick={() => {
                window.location.href = window.location.origin;
              }}
              className="w-full py-2 bg-zinc-800 text-xs font-bold rounded-lg border border-zinc-700 hover:bg-zinc-750 font-sans cursor-pointer"
            >
              Return to Catalog
            </button>
          </div>
        ) : (
          product && (
            <form onSubmit={handleStripePay} className="p-5 space-y-4">
              {/* Product Info Segment */}
              <div className="p-4 bg-zinc-950 border border-zinc-850 rounded-2xl flex items-center gap-3">
                <div className="w-12 h-12 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center text-2xl select-none shrink-0 shadow">
                  {getProductEmoji(product.name, product.category)}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <h4 className="text-sm font-black text-white truncate leading-tight font-sans">
                    {product.name}
                  </h4>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5 font-mono">
                    Category: {product.category}
                  </p>
                  
                  {/* Current Discount Price Tag */}
                  <div className="mt-1.5 flex items-baseline gap-2">
                    <span className="text-sm font-black text-orange-400 font-mono">
                      ZMW {parseFloat((product.originalPrice * (1 - getDiscountDetails(product.expiryDate).discount)).toFixed(2)).toFixed(2)}
                    </span>
                    <span className="text-[10px] text-zinc-550 line-through font-mono">
                      ZMW {product.originalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Secure Shield tag */}
              <div className="bg-zinc-950/50 p-3.5 border border-zinc-855 rounded-xl flex items-center gap-2.5 text-left text-[11px] text-zinc-400">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="font-bold text-zinc-300">Stripe Merchant Guard</p>
                  <p className="text-[9.5px] text-zinc-500">Fully compliant end-to-end tokenization payment processing.</p>
                </div>
              </div>

              {/* Stripe Credit Card Inputs */}
              <div className="space-y-3.5 text-left">
                <span className="text-[9px] text-zinc-550 font-extrabold uppercase tracking-widest block">Stripe Card Particulars</span>
                
                {/* Cardholder name picker */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-400">Cardholder Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-zinc-550" />
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required
                      className="w-full pl-9 pr-4 py-2.5 text-xs bg-zinc-950 border border-zinc-800 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-semibold font-sans"
                    />
                  </div>
                </div>

                {/* Card number input */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-zinc-400">Card Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3 w-4 h-4 text-zinc-550" />
                    <input
                      type="text"
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      required
                      className="w-full pl-9 pr-4 py-2.5 text-xs bg-zinc-950 border border-zinc-800 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold font-mono"
                    />
                  </div>
                </div>

                {/* Grid of expiry and CVV inputs */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-400">Expiry Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-4 h-4 text-zinc-550" />
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        required
                        className="w-full pl-9 pr-4 py-2.5 text-xs bg-zinc-950 border border-zinc-800 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-zinc-400">CVV</label>
                    <input
                      type="password"
                      placeholder="123"
                      value={cardCvv}
                      onChange={handleCvvChange}
                      required
                      className="w-full px-4 py-2.5 text-xs bg-zinc-950 border border-zinc-800 text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-orange-500 font-bold font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Action purchase confirm button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 bg-orange-500 hover:opacity-95 text-zinc-950 text-xs font-black rounded-xl uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all outline-none border-none cursor-pointer font-extrabold [font-weight:900] shadow-lg shadow-orange-500/10 active:scale-95"
                >
                  {isProcessing ? (
                    <div className="h-4.5 w-4.5 border-2 border-zinc-950 border-t-transparent animate-spin rounded-full" />
                  ) : (
                    <span>
                      Pay ZMW {parseFloat((product.originalPrice * (1 - getDiscountDetails(product.expiryDate).discount)).toFixed(2)).toFixed(2)} Now
                    </span>
                  )}
                </button>
              </div>
            </form>
          )
        )}
      </div>
    </div>
  );
};
export default MobileCheckout;
