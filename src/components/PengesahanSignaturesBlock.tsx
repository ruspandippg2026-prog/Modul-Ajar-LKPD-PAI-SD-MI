import React from 'react';
import type { ModuleFormInput } from '../types/module';
import { isSafeImageDataUrl } from '../utils/imageBackgroundRemover';

interface PengesahanSignaturesBlockProps {
  input: ModuleFormInput;
  subtitle?: string;
  hideTopBorder?: boolean;
  useMapelJenjangLabel?: boolean;
}

function formatNipDisplay(nip?: string): string {
  const cleaned = (nip || '').trim();
  if (!cleaned || /^nip\.?\s*-?$/i.test(cleaned) || cleaned === '-') {
    return 'NIP. -';
  }
  if (/^nip\.?\s+/i.test(cleaned)) {
    return `NIP. ${cleaned.replace(/^nip\.?\s+/i, '')}`;
  }
  return `NIP. ${cleaned}`;
}

function formatTeacherRoleLabel(input: ModuleFormInput, useMapelJenjangLabel?: boolean): string {
  if (!useMapelJenjangLabel) {
    return 'Guru Mata Pelajaran';
  }
  const mapelClean = input.mapel.trim();
  if (/pendidikan agama islam/i.test(mapelClean)) {
    return 'Guru Pendidikan Agama Islam';
  }
  const withoutTrailingParens = mapelClean.replace(/\s*\([^)]+\)\s*$/, '').trim();
  return `Guru ${withoutTrailingParens} (${input.jenjang})`;
}

export const PengesahanSignaturesBlock: React.FC<PengesahanSignaturesBlockProps> = ({
  input,
  subtitle,
  hideTopBorder = false,
  useMapelJenjangLabel = false,
}) => {
  const hasHeadmasterSig = isSafeImageDataUrl(input.headmasterSignature);
  const hasStamp = isSafeImageDataUrl(input.schoolStamp);
  const hasTeacherSig = isSafeImageDataUrl(input.teacherSignature);

  const placements = input.signaturePlacements;
  const kepsekScale = Math.max(40, Math.min(200, placements?.headmasterSignature?.scale ?? 100)) / 100;
  const stampScale = Math.max(40, Math.min(200, placements?.schoolStamp?.scale ?? 100)) / 100;
  const teacherScale = Math.max(40, Math.min(200, placements?.teacherSignature?.scale ?? 100)) / 100;

  const kepsekOffsetX = placements?.headmasterSignature?.offsetX ?? 0;
  const kepsekOffsetY = placements?.headmasterSignature?.offsetY ?? 0;
  const stampOffsetX = placements?.schoolStamp?.offsetX ?? 0;
  const stampOffsetY = placements?.schoolStamp?.offsetY ?? 0;
  const teacherOffsetX = placements?.teacherSignature?.offsetX ?? 0;
  const teacherOffsetY = placements?.teacherSignature?.offsetY ?? 0;

  const stampHeightPx = Math.round(76 * stampScale);
  const kepsekHeightPx = Math.round(72 * kepsekScale);
  const teacherHeightPx = Math.round(72 * teacherScale);

  const maxOffsetY = Math.max(
    hasHeadmasterSig ? Math.abs(kepsekOffsetY) : 0,
    hasStamp ? Math.abs(stampOffsetY) : 0,
    hasTeacherSig ? Math.abs(teacherOffsetY) : 0,
  );
  const rowMinHeight = Math.max(
    96,
    Math.max(
      hasStamp ? stampHeightPx : 0,
      hasHeadmasterSig ? kepsekHeightPx : 0,
      hasTeacherSig ? teacherHeightPx : 0,
    ) +
      maxOffsetY * 2 +
      16,
  );

  const stampStyle: React.CSSProperties = {
    height: `${stampHeightPx}px`,
    width: 'auto',
    maxWidth: hasHeadmasterSig ? '44%' : '100%',
    transform: `translate(${stampOffsetX}px, ${stampOffsetY}px)`,
  };
  const kepsekStyle: React.CSSProperties = {
    height: `${kepsekHeightPx}px`,
    width: 'auto',
    maxWidth: hasStamp ? '50%' : '100%',
    transform: `translate(${kepsekOffsetX}px, ${kepsekOffsetY}px)`,
  };
  const teacherStyle: React.CSSProperties = {
    height: `${teacherHeightPx}px`,
    width: 'auto',
    maxWidth: '100%',
    transform: `translate(${teacherOffsetX}px, ${teacherOffsetY}px)`,
  };

  const colAlignClass = hideTopBorder ? 'text-left pl-2 sm:pl-4' : 'text-center';
  const sigBoxJustifyClass = hideTopBorder ? 'justify-start' : 'justify-center';

  return (
    <div
      className={`avoid-break keep-together ${
        hideTopBorder ? 'pt-6' : 'pt-7 border-t-2 border-slate-200'
      } space-y-4`}
    >
      {subtitle && (
        <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-600">
          {subtitle}
        </p>
      )}

      <div className="grid grid-cols-2 gap-x-6 sm:gap-x-12 gap-y-2 text-xs sm:text-[13px] max-w-4xl mx-auto">
        {/* Baris 1: Jabatan / Tempat & Tanggal */}
        <div className={`${colAlignClass} min-w-0 leading-snug`}>
          <p className="text-slate-800">Mengetahui,</p>
          <p className="text-slate-900">Kepala {input.schoolName}</p>
        </div>
        <div className={`${colAlignClass} min-w-0 leading-snug`}>
          <p className="text-slate-800">{input.kotaTanggal}</p>
          <p className="text-slate-900">{formatTeacherRoleLabel(input, useMapelJenjangLabel)}</p>
        </div>

        {/* Baris 2: Ruang Stempel & Tanda Tangan */}
        <div
          style={{ minHeight: `${rowMinHeight}px` }}
          className={`${colAlignClass} min-w-0 relative py-2 flex items-center gap-3 ${sigBoxJustifyClass}`}
        >
          {hasStamp && (
            <img
              src={input.schoolStamp}
              alt="Stempel Sekolah"
              style={stampStyle}
              className="relative z-0 shrink-0 object-contain opacity-90 mix-blend-multiply pointer-events-none select-none"
            />
          )}
          {hasHeadmasterSig && (
            <img
              src={input.headmasterSignature}
              alt={`TTD ${input.headmasterName}`}
              style={kepsekStyle}
              className="relative z-10 min-w-0 object-contain pointer-events-none select-none"
            />
          )}
        </div>
        <div
          style={{ minHeight: `${rowMinHeight}px` }}
          className={`${colAlignClass} min-w-0 relative py-2 flex items-center ${sigBoxJustifyClass}`}
        >
          {hasTeacherSig && (
            <img
              src={input.teacherSignature}
              alt={`TTD ${input.teacherName}`}
              style={teacherStyle}
              className="max-w-full object-contain pointer-events-none select-none"
            />
          )}
        </div>

        {/* Baris 3: Nama Lengkap & NIP sejajar horizontal */}
        <div className={`${colAlignClass} min-w-0 leading-snug`}>
          <p className="font-bold text-slate-900 underline decoration-slate-900 underline-offset-2">
            {input.headmasterName}
          </p>
          <p className="text-slate-700 text-xs mt-0.5">{formatNipDisplay(input.headmasterNip)}</p>
        </div>
        <div className={`${colAlignClass} min-w-0 leading-snug`}>
          <p className="font-bold text-slate-900 underline decoration-slate-900 underline-offset-2">
            {input.teacherName}
          </p>
          <p className="text-slate-700 text-xs mt-0.5">{formatNipDisplay(input.teacherNip)}</p>
        </div>
      </div>
    </div>
  );
};
