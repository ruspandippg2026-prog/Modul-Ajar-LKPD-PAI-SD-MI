import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Loader2, RotateCcw, Sparkles, X } from 'lucide-react';
import { cleanImageDataUrl, tidyImageDataUrl } from '../utils/imageBackgroundRemover';

interface StampCleanModalProps {
  open: boolean;
  stampDataUrl: string;
  onClose: () => void;
  onSave: (cleanedPngDataUrl: string) => void;
}

export const StampCleanModal: React.FC<StampCleanModalProps> = ({
  open,
  stampDataUrl,
  onClose,
  onSave,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const erasingRef = useRef(false);

  const [cleanliness, setCleanliness] = useState(72);
  const [brushSize, setBrushSize] = useState(14);
  const [processing, setProcessing] = useState(false);

  const drawDataUrlToCanvas = async (url: string) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !url) return;

    await new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const scale = Math.min(
          (canvas.width - 20) / Math.max(1, img.width),
          (canvas.height - 20) / Math.max(1, img.height),
        );
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = url;
    });
  };

  useEffect(() => {
    if (!open || !stampDataUrl) return;
    setCleanliness(72);
    drawDataUrlToCanvas(stampDataUrl);
  }, [open, stampDataUrl]);

  if (!open) return null;

  const handleApplyCleanSlider = async (nextLevel: number) => {
    setCleanliness(nextLevel);
    if (!stampDataUrl) return;
    setProcessing(true);
    try {
      const cleaned = await cleanImageDataUrl(stampDataUrl, 'stamp', nextLevel);
      await drawDataUrlToCanvas(cleaned);
    } finally {
      setProcessing(false);
    }
  };

  const eraseAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handleSave = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setProcessing(true);
    try {
      const raw = canvas.toDataURL('image/png');
      const tidied = await tidyImageDataUrl(raw, 'stamp');
      onSave(tidied);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-700" />
            <h4 className="font-serif-title font-bold text-slate-900 text-base">
              Hapus Noda &amp; Atur Kebersihan Stempel
            </h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Tingkat Kebersihan Latar &amp; Noda Otomatis</span>
              <span className="font-bold text-teal-700 tabular-nums">{cleanliness}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={95}
              step={5}
              value={cleanliness}
              onChange={(e) => handleApplyCleanSlider(Number(e.target.value))}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">
              Geser ke kanan untuk menghilangkan sisa bayangan/noda kertas lebih kuat, lalu gosok langsung di kanvas jika masih ada titik noda tersisa.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <Eraser className="w-3.5 h-3.5 text-red-600" />
              <span>Kuas Penghapus Noda Manual (Klik &amp; Seret)</span>
            </span>
            <div className="flex items-center gap-1">
              {[
                { label: 'Kecil', s: 8 },
                { label: 'Sedang', s: 15 },
                { label: 'Besar', s: 24 },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setBrushSize(b.s)}
                  className={`px-2 py-0.5 rounded-md border font-semibold cursor-pointer ${
                    brushSize === b.s
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-white text-slate-600 border-slate-300'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative border-2 border-dashed border-slate-300 rounded-xl bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:10px_10px] bg-white overflow-hidden">
            {processing && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 text-xs font-bold text-teal-800 gap-1.5">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membersihkan noda...</span>
              </div>
            )}
            <canvas
              ref={canvasRef}
              width={360}
              height={280}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                erasingRef.current = true;
                eraseAt(e);
              }}
              onPointerMove={(e) => {
                if (erasingRef.current) eraseAt(e);
              }}
              onPointerUp={() => {
                erasingRef.current = false;
              }}
              onPointerCancel={() => {
                erasingRef.current = false;
              }}
              className="w-full h-64 cursor-crosshair touch-none block"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => drawDataUrlToCanvas(stampDataUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Gambar</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-xl cursor-pointer disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              <span>Terapkan Stempel Bersih</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
