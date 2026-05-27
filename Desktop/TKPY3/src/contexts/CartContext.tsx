import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { getDiscountDetails, api } from '../services/api';
import { useAuth } from './AuthContext';
import { processCheckoutWithWallet } from '../services/walletService';
import { useWallet } from './WalletContext';

interface CartContextType {
  cartItems: CartItem[];
  useTokens: boolean;
  setUseTokens: (val: boolean) => void;
  addToCart: (product: Product, customQuantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotals: (availableTokens: number) => {
    subtotal: number; // Sum of discounted prices
    tokenDiscount: number; // K1 per token up to 50% of subtotal
    finalTotal: number;
    tokensToUse: number;
  };
  checkout: () => Promise<{ success: boolean; orderId?: string; finalTotal?: string; error?: string }>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { wallet, deductCheckout } = useWallet();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [useTokens, setUseTokens] = useState<boolean>(false);

  // Restore cart on init
  useEffect(() => {
    const savedCart = localStorage.getItem(`tokenpay_cart_${user?.uid || 'guest'}`);
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    } else {
      setCartItems([]);
    }
    setUseTokens(false);
  }, [user]);

  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem(`tokenpay_cart_${user?.uid || 'guest'}`, JSON.stringify(items));
  };

  const addToCart = (product: Product, customQuantity?: number) => {
    const disc = getDiscountDetails(product.expiryDate);
    const discountedPrice = parseFloat((product.originalPrice * (1 - disc.discount)).toFixed(2));
    
    const qtyToAdd = customQuantity || 1;
    const existing = cartItems.find(item => item.productId === product.id);
    if (existing) {
      const newQty = Math.min(product.quantity, existing.quantity + qtyToAdd);
      const updated = cartItems.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: newQty }
          : item
      );
      saveCart(updated);
    } else {
      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        quantity: Math.min(product.quantity, qtyToAdd),
        price: discountedPrice,
        originalPrice: product.originalPrice,
        imageUrl: product.imageUrl,
        category: product.category,
        expiryDate: product.expiryDate
      };
      saveCart([...cartItems, newItem]);
    }
  };

  const removeFromCart = (productId: string) => {
    const filtered = cartItems.filter(item => item.productId !== productId);
    saveCart(filtered);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updated = cartItems.map(item => 
      item.productId === productId 
        ? { ...item, quantity }
        : item
    );
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
    setUseTokens(false);
  };

  // 3.2 Token System: 1 token = K1 off. Max discount: 50% of order total
  const getTotals = (availableTokens: number) => {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    let tokenDiscount = 0;
    let tokensToUse = 0;
    
    if (useTokens && availableTokens > 0) {
      const maxDiscountAllowed = subtotal * 0.50; // Max 50% of total
      const desiredDiscount = availableTokens; // 1 Token = K1 
      tokenDiscount = Math.min(desiredDiscount, maxDiscountAllowed);
      // Let's round discount to 2 decimal places
      tokenDiscount = parseFloat(tokenDiscount.toFixed(2));
      // tokens used is equivalent to the discount amount since 1 token = K1 discount
      tokensToUse = Math.ceil(tokenDiscount);
    }
    
    const finalTotal = parseFloat(Math.max(0, subtotal - tokenDiscount).toFixed(2));
    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      tokenDiscount,
      finalTotal,
      tokensToUse
    };
  };

  const checkout = async () => {
    if (!user) return { success: false, error: "Please log in first" };
    if (cartItems.length === 0) return { success: false, error: "Cart is empty" };
    
    const availableTokens = wallet?.tokenPoints || 0;
    const { subtotal, tokensToUse, finalTotal } = getTotals(availableTokens);

    try {
      const payloadItems = cartItems.map(it => ({
        productId: it.productId,
        name: it.name,
        quantity: it.quantity,
        price: it.price
      }));

      // Execute unified Wallet Checkout Process with limit controls
      const res = await processCheckoutWithWallet(
        user.uid,
        subtotal,
        useTokens ? tokensToUse : 0,
        payloadItems
      );

      if (res.success) {
        // Record details in general checkout registers
        await api.checkout({
          userId: user.uid,
          total: subtotal,
          useTokens: useTokens && tokensToUse > 0,
          tokensUsed: tokensToUse,
          items: payloadItems
        });

        // Sync wallet contexts dynamically
        deductCheckout(res.wallet.balance, useTokens ? tokensToUse : 0);
        clearCart();
        
        return {
          success: true,
          orderId: res.transaction.id,
          finalTotal: res.transaction.amount.toFixed(2)
        };
      }
      return { success: false, error: "Checkout transaction failed" };
    } catch (err: any) {
      console.error(err);
      return { success: false, error: err.message || "Checkout error occurred" };
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      useTokens,
      setUseTokens,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotals,
      checkout
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
