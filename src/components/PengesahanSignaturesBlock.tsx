import React from 'react';
import type { ModuleFormInput } from '../types/module';
import { isSafeImageDataUrl } from '../utils/imageBackgroundRemover';

interface PengesahanSignaturesBlockProps {
  input: ModuleFormInput;
  subtitle?: string;
}

function formatNipDisplay(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') {
    return '-';
  }
  if (/^nip\.?\s+/i.test(cleaned)) {
    return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  }
  return `NIP. ${cleaned}`;
}

export const PengesahanSignaturesBlock: React.FC<PengesahanSignaturesBlockProps> = ({
  input,
  subtitle,
}) => {
  const hasHeadmasterSig = isSafeImageDataUrl(input.headmasterSignature);
  const hasStamp = isSafeImageDataUrl(input.schoolStamp);
  const hasTeacherSig = isSafeImageDataUrl(input.teacherSignature);

  const placements = input.signaturePlacements;
  const kepsekStyle: React.CSSProperties = {
    transform: `translate(${placements?.headmasterSignature?.offsetX ?? 0}px, ${placements?.headmasterSignature?.offsetY ?? 0}px) scale(${(placements?.headmasterSignature?.scale ?? 100) / 100})`,
    transformOrigin: 'center center',
  };
  const stampStyle: React.CSSProperties = {
    transform: `translate(${placements?.schoolStamp?.offsetX ?? 0}px, ${placements?.schoolStamp?.offsetY ?? 0}px) scale(${(placements?.schoolStamp?.scale ?? 100) / 100})`,
    transformOrigin: 'center center',
  };
  const teacherStyle: React.CSSProperties = {
    transform: `translate(${placements?.teacherSignature?.offsetX ?? 0}px, ${placements?.teacherSignature?.offsetY ?? 0}px) scale(${(placements?.teacherSignature?.scale ?? 100) / 100})`,
    transformOrigin: 'center center',
  };

  return (
    <div className="avoid-break keep-together pt-7 border-t-2 border-slate-200 space-y-4">
      {subtitle && (
        <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-600">
          {subtitle}
        </p>
      )}

      <div className="flex justify-between items-end text-xs sm:text-sm gap-6">
        {/* Left: Kepala Sekolah / Madrasah + Stempel Sekolah */}
        <div className="text-center space-y-1 my-2 min-w-[180px] sm:min-w-[230px]">
          <p className="text-slate-600">Mengetahui,</p>
          <p className="font-bold text-slate-900">Kepala {input.schoolName}</p>
          <div className="relative h-24 flex items-center justify-center">
            {hasStamp && (
              <img
                src={input.schoolStamp}
                alt="Stempel Sekolah"
                style={stampStyle}
                className="absolute left-1 sm:left-3 top-1 h-20 w-20 object-contain opacity-90 mix-blend-multiply pointer-events-none select-none"
              />
            )}
            {hasHeadmasterSig && (
              <img
                src={input.headmasterSignature}
                alt={`TTD ${input.headmasterName}`}
                style={kepsekStyle}
                className="relative z-10 max-h-20 max-w-[170px] object-contain pointer-events-none select-none"
              />
            )}
          </div>
          <p className="font-bold text-slate-900 border-b-2 border-slate-900 pb-0.5 inline-block">
            {input.headmasterName}
          </p>
          <p className="text-slate-500 text-[11px]">{formatNipDisplay(input.headmasterNip)}</p>
        </div>

        {/* Right: Guru Mata Pelajaran + TTD Guru Mapel */}
        <div className="text-center space-y-1 my-2 min-w-[180px] sm:min-w-[230px]">
          <p className="text-slate-600">{input.kotaTanggal}</p>
          <p className="font-bold text-slate-900">Guru Mata Pelajaran</p>
          <div className="relative h-24 flex items-center justify-center">
            {hasTeacherSig && (
              <img
                src={input.teacherSignature}
                alt={`TTD ${input.teacherName}`}
                style={teacherStyle}
                className="max-h-20 max-w-[170px] object-contain pointer-events-none select-none"
              />
            )}
          </div>
          <p className="font-bold text-slate-900 border-b-2 border-slate-900 pb-0.5 inline-block">
            {input.teacherName}
          </p>
          <p className="text-slate-500 text-[11px]">{formatNipDisplay(input.teacherNip)}</p>
        </div>
      </div>
    </div>
  );
};
