import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Smartphone, ShieldCheck, Sparkles } from 'lucide-react';

interface QRCodeCheckoutProps {
  productId: string;
  productName: string;
  productPrice: number;
}

export const QRCodeCheckout: React.FC<QRCodeCheckoutProps> = ({
  productId,
  productName,
  productPrice,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileUrl, setMobileUrl] = useState<string>('');

  useEffect(() => {
    // Generate mobile checkout URL referencing active domain dynamically
    const dynamicOrigin = window.location.origin;
    const checkoutUrl = `${dynamicOrigin}?page=mobile-checkout&productId=${productId}`;
    setMobileUrl(checkoutUrl);

    QRCode.toDataURL(
      checkoutUrl,
      {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      },
      (err, url) => {
        if (err) {
          console.error('[QRCodeCheckout] Error generating QR code:', err);
        } else {
          setQrDataUrl(url);
        }
        setLoading(false);
      }
    );
  }, [productId]);

  return (
    <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-5 flex flex-col items-center text-center space-y-4 shadow-xl">
      <div className="flex items-center gap-2 text-orange-400">
        <QrCode className="w-5 h-5" />
        <h4 className="text-xs font-black uppercase tracking-wider font-mono">
          Scan QR Code to Buy on Mobile
        </h4>
      </div>

      <p className="text-[10px] text-zinc-400 leading-normal max-w-[280px]">
        Scan with your smartphone camera to load secure terminal payment for{' '}
        <strong className="text-white">{productName}</strong> instantly on your phone.
      </p>

      {/* QR Code Canvas/Image Visualizer */}
      <div className="relative p-3 bg-white rounded-xl shadow-lg border-2 border-orange-500/10 flex items-center justify-center">
        {loading ? (
          <div className="w-48 h-48 flex items-center justify-center text-zinc-500">
            <span className="h-6 w-6 border-2 border-orange-500 border-t-transparent animate-spin rounded-full" />
          </div>
        ) : (
          <div className="relative">
            <img
              src={qrDataUrl}
              alt="Scan QR code for Mobile Checkout"
              className="w-44 h-44 rounded"
            />
            {/* Overlay center badge representing TokenPay */}
            <div className="absolute inset-0 m-auto w-10 h-10 bg-zinc-950 rounded-full border-2 border-orange-500 flex items-center justify-center text-white text-[10px] font-black font-mono shadow">
              TP
            </div>
          </div>
        )}
      </div>

      {/* Cross Device connection indicator details */}
      <div className="w-full bg-zinc-900/60 p-3 rounded-xl border border-zinc-855 text-left space-y-2">
        <div className="flex items-start gap-2.5">
          <Smartphone className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-white block">Cross-Device Checkout sync</span>
            <span className="text-[9px] text-zinc-500 block">Seamless handoff from desktop to multi-channel mobile gateways.</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80 text-[10px] text-zinc-400">
          <span className="font-semibold">Terminal Security</span>
          <span className="flex items-center gap-1 text-emerald-400 font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Encrypted SECURE</span>
          </span>
        </div>
      </div>

      <div className="w-full">
        <span className="text-[8.5px] text-zinc-650 font-mono break-all line-clamp-1 block">
          QR: {mobileUrl}
        </span>
      </div>
    </div>
  );
};
