import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Product } from '../types';
import { Download, Printer } from 'lucide-react';

interface ProductQRCodeProps {
  product: Product;
  size?: number;
}

export const ProductQRCode: React.FC<ProductQRCodeProps> = ({ product, size = 90 }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  const generateQRValue = (p: Product) => {
    return JSON.stringify({
      type: 'tokenpay_product',
      productId: p.productId || p.id,
      productName: p.productName || p.name,
      vendorId: p.vendorId || 'VENDOR_user123',
      price: p.discountedPrice || p.originalPrice
    });
  };

  useEffect(() => {
    const generate = async () => {
      try {
        const text = generateQRValue(product);
        // We use black foreground on light background for perfect, universal camera scanability
        const url = await QRCode.toDataURL(text, {
          margin: 1,
          width: size,
          color: {
            dark: '#18181b',  // zinc-900 (almost pitch black)
            light: '#ffffff' // pure white
          }
        });
        setDataUrl(url);
      } catch (err) {
        console.error('Failed to generate QR code', err);
      }
    };
    generate();
  }, [product, size]);

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `qr_${product.productId || product.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    const win = window.open();
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Print QR Code - ${product.name || product.productName}</title>
          <style>
            body {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
              font-family: sans-serif;
              background-color: white;
              color: black;
            }
            img {
              width: 250px;
              height: 250px;
              border: 1px solid #ccc;
              padding: 10px;
              border-radius: 8px;
            }
            h1 { font-size: 20px; margin-bottom: 5px; }
            p { font-size: 14px; margin: 3px 0; color: #555; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" />
          <h1 style="margin-top: 20px;">${product.name || product.productName}</h1>
          <p>Product ID: <strong>${product.productId || product.id}</strong></p>
          <p>Price: <strong>ZMW ${(product.discountedPrice || product.originalPrice).toFixed(2)}</strong></p>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  if (!dataUrl) {
    return <div className="animate-pulse bg-zinc-800 rounded-lg" style={{ width: size, height: size }} />;
  }

  return (
    <div 
      className="flex flex-col items-center gap-1.5 bg-zinc-950 p-2 rounded-xl border border-zinc-800 shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <img 
        src={dataUrl} 
        alt="Product QR" 
        className="rounded bg-white p-1" 
        style={{ width: size, height: size }} 
      />
      <div className="flex gap-1.5">
        <button
          onClick={handleDownload}
          className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-orange-500 transition-all cursor-pointer"
          title="Download PNG QR"
        >
          <Download className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={handlePrint}
          className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-orange-500 transition-all cursor-pointer"
          title="Print QR"
        >
          <Printer className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
