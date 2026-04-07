
import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface MobileSyncModalProps {
  onClose: () => void;
  currentView: string;
  employeeId: string | null;
}

const MobileSyncModal: React.FC<MobileSyncModalProps> = ({ onClose, currentView, employeeId }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Construct Deep Link URL
  const baseUrl = window.location.origin + window.location.pathname;
  const deepLink = `${baseUrl}?view=${currentView}${employeeId ? `&id=${employeeId}` : ''}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        deepLink,
        {
          width: 280,
          margin: 1,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        },
        (error) => {
          if (error) console.error('QR Failed:', error);
        }
      );
    }
  }, [deepLink]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/95 backdrop-blur-2xl animate-in fade-in duration-500">
      <div className="w-full max-w-sm relative animate-in zoom-in-95 duration-300">
        {/* Abstract Scanner Frame */}
        <div className="absolute -inset-10 bg-blue-500/5 blur-[100px] rounded-full"></div>
        
        <div className="relative glass rounded-[60px] p-10 border border-white/20 shadow-[0_0_80px_rgba(59,130,246,0.2)] text-center">
          <button 
            onClick={onClose} 
            className="absolute top-8 right-8 w-10 h-10 rounded-full glass hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              Neural Sync
            </div>
            <h3 className="text-3xl font-black text-white leading-tight">Mobile Transfer</h3>
            <p className="text-sm text-slate-500 mt-2">Scan to resume this view on your device</p>
          </div>

          <div className="relative inline-block p-6 bg-white rounded-[40px] shadow-2xl mb-10 group overflow-hidden">
            {/* High-visibility scanner line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_20px_#3b82f6] z-10 animate-[sync_2.5s_infinite_ease-in-out]"></div>
            
            <canvas ref={canvasRef} className="rounded-2xl transition-transform duration-700 group-hover:scale-[1.05]"></canvas>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-center gap-4 text-slate-500">
              <i className="fa-brands fa-apple text-xl"></i>
              <div className="w-px h-4 bg-white/10"></div>
              <i className="fa-brands fa-android text-xl"></i>
            </div>
            
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.3em] italic">
              Point your camera at the screen
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes sync {
          0% { top: 0%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default MobileSyncModal;
