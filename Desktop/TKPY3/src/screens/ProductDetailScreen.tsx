import React, { useState } from 'react';
import { Product } from '../types';
import { getDiscountDetails, getProductEmoji } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { 
  ArrowLeft, ShoppingCart, Tag, MapPin, Calendar, 
  Info, Check, AlertTriangle, Package, Minus, Plus, Bookmark, X, Sparkles,
  Zap, QrCode
} from 'lucide-react';
import { QRCodeCheckout } from '../components/QRCodeCheckout';

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
  onNavigateToCart: () => void;
}

const getDetailedDescription = (name: string, category: string): string => {
  const n = name.toLowerCase();
  if (n.includes('apple')) {
    return "These crisp, juicy Organic Apples are harvested at peak ripeness from certified local groves. Packed with vitamins, dietary fiber, and natural antioxidants, they are perfect for wholesome snacking, tossing into salads, or baking delicious family pies. Purchased today, they help reduce retail surplus and eliminate organic food waste!";
  }
  if (n.includes('milk')) {
    return "Premium quality, pasteurized Organic Whole Milk sourced directly from regional dairy cooperatives. Rich in calcium, essential Vitamin D, and minerals, it offers a creamy taste perfect for morning coffees, children's milkshakes, cereal bowls, or daily culinary baking recipes. Grab this fresh batch and combat local dairy waste!";
  }
  if (n.includes('bread') || n.includes('wheat')) {
    return "Slow-fermented Whole Wheat Bread baked fresh in stone ovens. Made with stoneground wheat flour, bran, and honey, it features a thick golden crust and soft, nutrient-dense interior ideal for nutritious lunchtime sandwiches, breakfast toasts, or dipping into warm broths. Grab a loaf to prevent premium baking surplus!";
  }
  if (n.includes('banana')) {
    return "Sweet, naturally sun-ripened organic bananas. Loaded with potassium, vitamin B6, and prebiotic fiber, these make the ultimate portable energy fuel for workouts or a perfect base for blending into morning superfood smoothies or home-baked banana bread. Help save these perfectly edible fruits from being discarded!";
  }
  if (n.includes('beef') || n.includes('meat')) {
    return "100% pasture-raised, grass-fed lean minced beef of select premium cuts. Double-ground daily for superior texture and freshness, it's ideal for gourmet homemade burger patties, authentic pasta bolognese, or seasoned taco stuffing. Highly perishable, secured under cold-chain standards — snag it now for huge waste savings!";
  }
  if (n.includes('spinach') || n.includes('arugula') || n.includes('greens')) {
    return "A premium, pre-washed blend of tender baby spinach and peppery arugula greens. Packed with iron, folate, and essential vitamins, this salad-ready blend is perfect as a vibrant base for healthy meals, blended green smoothies, or light sautéing. Help offset perishable fresh farm waste today!";
  }
  return `This high-quality ${category.toLowerCase()} product is sourced from our trusted local partners under the highest standards of safety and sustainability. This fresh batch is marked down significantly as its expiry limits approach. Take action now to get premium nutrition, save money, and cut down local agricultural surplus!`;
};

// Formats the expiration notice beautifully based on days left
const getExpiryTextAndStyle = (expiryDateStr: string, discount: number) => {
  const today = new Date();
  today.setHours(0,0,0,0);
  const expDate = new Date(expiryDateStr);
  expDate.setHours(0,0,0,0);
  
  const diffMs = expDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return {
      text: "Expires TODAY (" + expiryDateStr + ")",
      style: "text-red-400 bg-red-950/30 border border-red-500/20",
      urgent: true
    };
  } else if (diffDays === 1) {
    return {
      text: "Expires Tomorrow (" + expiryDateStr + ")",
      style: "text-red-400 bg-red-950/20 border border-red-500/15",
      urgent: true
    };
  } else if (diffDays > 1 && diffDays <= 3) {
    return {
      text: `Expires in ${diffDays} days (${expiryDateStr})`,
      style: "text-amber-400 bg-amber-950/20 border border-amber-500/15",
      urgent: true
    };
  } else {
    return {
      text: `Expires ${expiryDateStr}`,
      style: "text-zinc-400 bg-zinc-900 border border-zinc-800",
      urgent: false
    };
  }
};

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  onBack,
  onNavigateToCart
}) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState<number>(1);
  const [isReserved, setIsReserved] = useState<boolean>(false);
  const [showReservationModal, setShowReservationModal] = useState<boolean>(false);
  const [reservationCode, setReservationCode] = useState<string>('');
  const [justAddedToCart, setJustAddedToCart] = useState<boolean>(false);
  const [showQRCode, setShowQRCode] = useState<boolean>(false);

  const disc = getDiscountDetails(product.expiryDate);
  const hasDiscount = disc.discount > 0;
  const discountedPrice = parseFloat((product.originalPrice * (1 - disc.discount)).toFixed(2));
  const savingsPerUnit = parseFloat((product.originalPrice - discountedPrice).toFixed(2));
  
  const totalOriginalPrice = parseFloat((product.originalPrice * quantity).toFixed(2));
  const totalDiscountedPrice = parseFloat((discountedPrice * quantity).toFixed(2));
  const totalSavings = parseFloat((savingsPerUnit * quantity).toFixed(2));

  const expiryDetails = getExpiryTextAndStyle(product.expiryDate, disc.discount);
  const description = product.overview || getDetailedDescription(product.name, product.category);
  const storeLocation = product.location || "Lusaka Central";

  const handleIncrement = () => {
    if (quantity < product.quantity) {
      setQuantity(prev => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setJustAddedToCart(true);
    setTimeout(() => {
      setJustAddedToCart(false);
    }, 2500);
  };

  const handleReserve = () => {
    const code = 'TP-' + Math.floor(100000 + Math.random() * 900000);
    setReservationCode(code);
    setIsReserved(true);
    setShowReservationModal(true);
  };

  return (
    <div className="flex flex-col flex-1 bg-zinc-950 text-zinc-100 select-none overflow-y-auto animate-fadeIn relative pb-6">
      {/* Detail Top Header bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-zinc-900 border-b border-zinc-800 backdrop-blur-md">
        <button
          onClick={onBack}
          className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all cursor-pointer flex items-center justify-center"
          title="Back to Catalog"
        >
          <ArrowLeft className="w-5 h-5 text-zinc-300" />
        </button>
        <h2 className="text-sm font-black text-white uppercase tracking-widest text-[11px] font-mono">
          Product Details
        </h2>
        <button
          onClick={onNavigateToCart}
          className="p-2 -mr-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-all cursor-pointer flex items-center justify-center relative"
          title="View Cart"
        >
          <ShoppingCart className="w-5 h-5 text-orange-500" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Main interactive Card Wrapper */}
        <div className="bg-zinc-900 border border-zinc-805 rounded-2xl overflow-hidden relative shadow-lg flex flex-col">
          
          {/* Top visual category and main discount tag */}
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <span className="bg-zinc-950/90 text-white text-[9px] font-bold px-2.5 py-1 rounded uppercase tracking-wider border border-zinc-800">
              {product.category}
            </span>
          </div>

          {hasDiscount && (
            <div className="absolute top-4 right-4 z-10">
              <span className="text-[10px] font-extrabold px-3 py-1 rounded bg-orange-950 text-orange-400 border border-orange-500/30 uppercase tracking-widest shadow-md">
                {disc.badge}
              </span>
            </div>
          )}

          {/* Centered Large product Emoji representation */}
          <div className="h-56 bg-gradient-to-b from-[#0e0e10] to-[#080809] flex items-center justify-center relative overflow-hidden border-b border-zinc-855/35">
            <span className="text-8x1 text-8xl filter drop-shadow hover:scale-110 transition-transform duration-300 select-none">
              {product.imageUrl && !product.imageUrl.startsWith('http') ? product.imageUrl : getProductEmoji(product.name, product.category)}
            </span>
            
            {/* Fine decoration detail */}
            <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-zinc-950/70 border border-zinc-800/80 rounded-full px-2.5 py-1 text-[9px] text-zinc-400">
              <Package className="w-3 h-3 text-orange-400" />
              <span className="font-mono font-bold tracking-tight">UPC: {product.barcode || '5901234123457'}</span>
            </div>
          </div>

          {/* Product dynamic layout context */}
          <div className="p-5 space-y-4">
            
            {/* Title, store location, stock availability breakdown */}
            <div className="space-y-1.5">
              <h1 className="text-xl font-black text-white tracking-tight font-display leading-tight">
                {product.name}
              </h1>
              
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400 font-medium">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  <span className="text-zinc-300">{storeLocation}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-zinc-300 font-mono font-bold">{product.quantity} items in stock</span>
                </div>
              </div>
            </div>

            {/* Pricing Details Panel: matches mockup perfectly */}
            <div className="p-4 bg-[#0a0a0b]/60 border border-zinc-800 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block mb-0.5">Discount Price</span>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-black text-orange-400 font-display font-mono">
                    K{discountedPrice.toFixed(2)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs text-zinc-500 line-through font-medium">
                      K{product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              {hasDiscount && (
                <div className="text-right">
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block mb-0.5">Total Savings</span>
                  <div className="px-3 py-1 bg-green-950/30 text-emerald-400 border border-green-500/20 rounded-lg text-xs font-black font-mono inline-block">
                    SAVE K{savingsPerUnit.toFixed(2)}
                  </div>
                </div>
              )}
            </div>

            {/* Warn-style Expiry tracker */}
            <div className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 ${expiryDetails.style}`}>
              {expiryDetails.urgent ? (
                <AlertTriangle className="w-4 h-4 shrink-0 text-orange-500 animate-pulse" />
              ) : (
                <Calendar className="w-4 h-4 shrink-0 text-zinc-400" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-semibold leading-tight truncate">{expiryDetails.text}</p>
                <p className="text-[10px] text-zinc-500 font-medium mt-0.5 leading-none">Prevent fresh inventory waste by claiming this soon!</p>
              </div>
            </div>

            {/* Description Area */}
            <div className="space-y-1.5">
              <span className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-widest block">Product Overview</span>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans text-justify">
                {description}
              </p>
            </div>

            <div className="border-t border-zinc-800/80 my-2"></div>

            {/* Quantity Selector Counter & Total price calculations */}
            <div className="flex items-center justify-between bg-[#0a0a0b]/30 p-3.5 border border-zinc-805 rounded-xl">
              <div>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block mb-1">Select Quantity</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-750 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-all disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-black font-mono text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={quantity >= product.quantity}
                    className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-750 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-all disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block mb-0.5">Calculated Total</span>
                <div className="space-y-0.5">
                  <h3 className="text-xl font-black text-white font-mono leading-none">
                    K{totalDiscountedPrice.toFixed(2)}
                  </h3>
                  {hasDiscount && (
                    <p className="text-[10px] text-emerald-400 font-bold font-mono">
                      Saved K{totalSavings.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons with Buy Now, Add to Cart, Reserve and Scan QR */}
            <div className="space-y-3 pt-2">
              <div className="flex gap-3">
                <button
                  onClick={handleReserve}
                  className="flex-1 py-3 bg-zinc-800 border border-zinc-700 hover:bg-zinc-750 text-white text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95"
                >
                  <Bookmark className="w-4 h-4 text-orange-400" />
                  <span>Reserve</span>
                </button>

                <button
                  onClick={handleAddToCart}
                  disabled={product.quantity <= 0}
                  className={`flex-1 py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 ${
                    product.quantity <= 0
                      ? 'bg-zinc-950 text-zinc-500 cursor-not-allowed border border-zinc-800'
                      : 'bg-zinc-800 border border-zinc-750 hover:bg-[#10B981] hover:text-zinc-950 hover:border-transparent text-white duration-200'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4 text-orange-400" />
                  <span>{product.quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                </button>
              </div>

              {product.quantity > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  {/* Option A: Buy Now (using checkout redirect flow) */}
                  <button
                    onClick={() => {
                      addToCart(product, quantity);
                      onNavigateToCart();
                    }}
                    className="py-3 bg-orange-500 hover:bg-orange-600 font-extrabold text-zinc-950 text-xs rounded-xl flex items-center justify-center gap-1.5 shrink-0 select-none shadow-lg shadow-orange-500/10 cursor-pointer transform active:scale-95 transition-all text-center [font-weight:900]"
                  >
                    <Zap className="w-4 h-4 text-zinc-950" />
                    <span>Buy Now (Direct)</span>
                  </button>

                  {/* Option B: Scan QR Code Toggle */}
                  <button
                    type="button"
                    onClick={() => setShowQRCode(!showQRCode)}
                    className={`py-3 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer transform active:scale-95 border ${
                      showQRCode 
                        ? 'bg-zinc-950 text-orange-400 border-orange-500/40' 
                        : 'bg-[#10B981] hover:opacity-90 text-zinc-950 border-transparent font-extrabold shadow-lg shadow-[#10B981]/10'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>{showQRCode ? 'Hide Mobile QR' : 'Scan to Purchase'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Dynamic QR Code Terminal view */}
            {showQRCode && product.quantity > 0 && (
              <div className="pt-2">
                <QRCodeCheckout 
                  productId={product.id}
                  productName={product.name}
                  productPrice={discountedPrice}
                />
              </div>
            )}

            {/* Success micro-notification indicator */}
            {justAddedToCart && (
              <div className="p-2 bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold rounded-lg text-center animate-fadeIn flex items-center justify-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Added {quantity} unit(s) of {product.name} to Cart successfully!</span>
              </div>
            )}

          </div>
        </div>

        {/* Informative safety tips footer */}
        <div className="bg-[#0a0a0b]/30 p-4 border border-zinc-855/30 rounded-xl flex items-start gap-3">
          <Info className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
          <p className="text-[10px] text-zinc-450 leading-relaxed font-sans">
            By purchasing near-expiration products on TokenPay, you actively combat environmental organic waste and get major rewards. Ensure checkout items are pickable from the store before expiration limit.
          </p>
        </div>
      </div>

      {/* Reservation Code Modal Overlay */}
      {showReservationModal && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-5 animate-fadeIn">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl w-full max-w-xs space-y-4 text-center relative shadow-2xl">
            <button
              onClick={() => setShowReservationModal(false)}
              className="absolute top-3 right-3 p-1.5 text-zinc-500 hover:text-white rounded-lg transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 bg-orange-500/10 border border-orange-500/30 rounded-full flex items-center justify-center text-orange-400 mx-auto animate-bounce">
              <Sparkles className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Item Reserved!</h3>
              <p className="text-[11px] text-zinc-400">
                You have successfully reserved <strong className="text-zinc-200">{quantity}x {product.name}</strong>.
              </p>
            </div>

            <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest block">Claiming Pickup Code</span>
              <strong className="text-lg font-black text-orange-400 font-mono tracking-widest">
                {reservationCode}
              </strong>
            </div>

            <p className="text-[10px] text-zinc-550 leading-relaxed max-w-[220px] mx-auto">
              Present this code at <strong className="text-zinc-300">{storeLocation}</strong> customer service desk within 2 hours to buy and claim your reserved products.
            </p>

            <button
              onClick={() => setShowReservationModal(false)}
              className="w-full py-2.5 bg-orange-500 text-zinc-950 text-xs font-black rounded-lg uppercase tracking-wider hover:opacity-90 cursor-pointer transition-all"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
