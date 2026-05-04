'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { FaTimes, FaCamera } from 'react-icons/fa';
import Button from './Button';

export default function QRCodeScanner({ onScan, onClose, isOpen }) {
  const scannerRef = useRef(null);
  const scannerInstanceRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [scannedValue, setScannedValue] = useState('');
  const hasScannedRef = useRef(false);

  useEffect(() => {
    if (!isOpen || !scannerRef.current) return;

    try {
      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          rememberLastUsedCamera: true,
          disableFlip: false,
        },
        false
      );

      scannerInstanceRef.current = scanner;
      setScanning(true);
      setError(null);

      scanner.render(
        (decodedText) => {
          // Prevent multiple rapid scans
          if (hasScannedRef.current) return;
          
          hasScannedRef.current = true;
          setScannedValue(decodedText);
          
          // Auto-stop scanning after successful scan
          scanner.pause();
          setScanning(false);
          
          // Call the callback after a brief delay to show the scanned value
          setTimeout(() => {
            onScan(decodedText);
          }, 500);
        },
        (errorMessage) => {
          // Silently handle scanning errors - these are normal during scanning
        }
      );
    } catch (err) {
      console.error('QR Scanner Error:', err);
      setError(err.message || 'Failed to initialize camera');
      setScanning(false);
    }

    return () => {
      if (scannerInstanceRef.current) {
        try {
          scannerInstanceRef.current.clear();
        } catch (err) {
          console.error('Error clearing scanner:', err);
        }
      }
    };
  }, [isOpen, onScan]);

  const handleClose = () => {
    hasScannedRef.current = false;
    setScannedValue('');
    setError(null);
    if (scannerInstanceRef.current) {
      try {
        scannerInstanceRef.current.clear();
      } catch (err) {
        console.error('Error clearing scanner:', err);
      }
    }
    onClose();
  };

  const handleRescan = () => {
    hasScannedRef.current = false;
    setScannedValue('');
    setError(null);
    
    if (scannerInstanceRef.current) {
      try {
        scannerInstanceRef.current.resume();
        setScanning(true);
      } catch (err) {
        console.error('Error resuming scanner:', err);
        setError('Failed to resume scanning');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-lg p-6 w-96 max-w-[90vw]">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FaCamera className="text-[var(--wp-primary)]" />
            Scan QR Code
          </h3>
          <button
            onClick={handleClose}
            className="text-[var(--text-secondary)] hover:text-white transition"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Scanner or Result */}
        {!scannedValue ? (
          <div className="space-y-4">
            {error && (
              <div className="bg-red-900 border border-red-700 rounded p-3 text-red-100 text-sm">
                {error}
              </div>
            )}
            
            <div 
              ref={scannerRef}
              id="qr-reader"
              className="w-full rounded-lg overflow-hidden bg-black border-2 border-[var(--border-color)]"
            />
            
            <p className="text-center text-sm text-[var(--text-secondary)]">
              Point your camera at a QR code
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-[var(--bg-tertiary)] border border-green-700 rounded-lg p-4">
              <p className="text-sm text-[var(--text-secondary)] mb-1">Scanned ID:</p>
              <p className="text-lg font-mono font-bold text-green-400 break-all">
                {scannedValue}
              </p>
            </div>
            
            <p className="text-center text-sm text-[var(--text-secondary)]">
              Processing...
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-6 flex gap-2">
          {scannedValue && (
            <Button
              variant="secondary"
              onClick={handleRescan}
              className="flex-1"
            >
              Scan Another
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={handleClose}
            className={scannedValue ? '' : 'w-full'}
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
