import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X, AlertCircle } from 'lucide-react';

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onClose: () => void;
  title?: string;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess, onClose, title = "Scan Product QR Code" }) => {
  const qrRegionId = "tokenpay-html5qr-reader";
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [errorStatus, setErrorStatus] = useState<string>('');
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;
    
    // We delay slightly to ensure DOM container is fully mounted and available
    const initTimer = setTimeout(() => {
      try {
        html5QrCode = new Html5Qrcode(qrRegionId);
        scannerRef.current = html5QrCode;

        html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
          },
          (decodedText) => {
            // Found a code!
            onScanSuccess(decodedText);
            if (html5QrCode && html5QrCode.isScanning) {
              html5QrCode.stop().then(() => {
                onClose();
              }).catch(err => {
                console.error("Stop error on scan match", err);
                onClose();
              });
            } else {
              onClose();
            }
          },
          () => {
            // Verbose logging from camera reading empty frames, safe to ignore
          }
        ).then(() => {
          setPermissionGranted(true);
        }).catch(err => {
          console.error("Camera scan start error:", err);
          setPermissionGranted(false);
          setErrorStatus(String(err.message || err));
        });
      } catch (e: any) {
        console.error("Initialization error:", e);
        setPermissionGranted(false);
        setErrorStatus(String(e.message || e));
      }
    }, 150);

    return () => {
      clearTimeout(initTimer);
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          console.log("Scanner cleaned up");
        }).catch(err => {
          console.error("Clean up stop error", err);
        });
      }
    };
  }, [onScanSuccess, onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-zinc-950/95 flex flex-col justify-center items-center p-6 backdrop-blur-md">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-zinc-850 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Camera className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>{title}</span>
          </h3>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera Stage Container */}
        <div className="p-5 flex flex-col items-center justify-center relative min-h-[300px] bg-zinc-950">
          <div 
            id={qrRegionId} 
            className="w-full max-w-[260px] h-[260px] rounded-xl overflow-hidden border border-zinc-800 bg-black/80"
          />

          {permissionGranted === false && (
            <div className="absolute inset-0 bg-zinc-900/95 flex flex-col items-center justify-center p-6 text-center">
              <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
              <h4 className="text-sm font-bold text-white mb-1.5 font-sans">Camera Access Blocked</h4>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4 font-medium">
                We need back camera access to read product bar/QR codes in-store. Please enable camera permissions.
              </p>
              <p className="text-[10px] text-zinc-500 font-mono mb-4 bg-zinc-950/55 p-1 px-2 border border-zinc-805 rounded italic">
                {errorStatus || 'Permissions not allowed.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-lg active:scale-95 transition-all cursor-pointer"
              >
                Close Scanner
              </button>
            </div>
          )}

          {permissionGranted === null && !errorStatus && (
            <div className="absolute inset-0 bg-zinc-950 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs text-zinc-400 font-bold font-mono">Opening Camera Feed...</p>
            </div>
          )}
        </div>

        {/* Scan instruction info */}
        <div className="p-4 bg-zinc-900/80 border-t border-zinc-850 text-center">
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
            Align QR code inside the viewport box
          </p>
        </div>
      </div>
    </div>
  );
};
