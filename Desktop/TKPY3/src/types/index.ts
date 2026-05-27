export interface Product {
  id: string;               // maps to productId for compatibility
  productId?: string;       // unique Product ID formatted as "PROD_XXXXXXXXXX"
  vendorId?: string;        // who listed it, formatted as "VENDOR_XXXXXXXXXX"
  productName?: string;     // Product Name
  name: string;             // mapped to product name for legacy compatibility
  category: 'Fruits' | 'Vegetables' | 'Dairy' | 'Bakery' | 'Meat' | 'Beverages' | 'Other' | string;
  originalPrice: number;
  discountedPrice?: number; // current calculated price based on markdown
  quantity: number;
  expiryDate: string;       // ISO date format (YYYY-MM-DD or full ISO)
  barcode?: string;
  imageUrl?: string;
  createdAt?: string;       // timestamp of creation
  overview?: string;        // maps to description for compatibility
  description?: string;     // custom description string
  location?: string;        // maps to storeLocation for compatibility
  storeLocation?: string;   // physical shop or location string
}

export interface User {
  uid: string;
  email: string;
  name: string;
  role: 'customer' | 'vendor';
  createdAt?: string;
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'PURCHASE' | 'WITHDRAWAL' | 'REFUND' | 'deposit' | 'withdraw' | 'purchase';
  amount: number;
  tokensEarned?: number;
  tokensUsed?: number;
  tokenChange?: number; // legacy compatibility
  stripePaymentIntentId?: string;
  productId?: string;
  timestamp: string;
  status: 'pending' | 'completed' | 'failed';
  description?: string; // compatibility
}

export interface Wallet {
  walletId: string;
  userId: string;
  role: 'customer' | 'vendor';
  balance: number;        // Current available funds in KWD
  tokenPoints: number;    // Loyalty points (1 token per K10 spent)
  currency: 'KWD';
  status: 'active' | 'frozen';
  transactions: Transaction[];
}

export interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  price: number; // Discounted price
  originalPrice: number;
  imageUrl?: string;
  category?: string;
  expiryDate?: string;
}

export interface Order {
  orderId: string;
  originalTotal: number;
  discountAmount: number;
  finalTotal: number;
  tokensUsed: number;
  items: CartItem[];
  timestamp: string;
}
