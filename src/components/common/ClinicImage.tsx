import React, { useState } from 'react';
import { Building2, Armchair, ShieldCheck, HeartPulse } from 'lucide-react';
import { ASSETS } from '../../lib/assets';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'front' | 'waiting' | 'examination';
  priority?: boolean;
  darkOverlay?: boolean;
  children?: React.ReactNode;
}

export const ClinicImage: React.FC<ClinicImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'front',
  priority = false,
  darkOverlay = true,
  children,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  // Map known source paths to bundled assets
  const resolvedSrc = React.useMemo(() => {
    if (src.includes('tampak-depan') || fallbackType === 'front') {
      return ASSETS.fotoTampakDepan || src;
    }
    if (src.includes('ruang-tunggu') || fallbackType === 'waiting') {
      return ASSETS.fotoRuangTunggu || src;
    }
    if (src.includes('pemeriksaan') || fallbackType === 'examination') {
      return ASSETS.fotoRuangPemeriksaan || src;
    }
    return src;
  }, [src, fallbackType]);

  React.useEffect(() => {
    setHasError(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [resolvedSrc]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Real Image */}
      {!hasError && (
        <img
          ref={imgRef}
          src={resolvedSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* High-Fidelity Fallback if photo not uploaded yet */}
      {(hasError || !isLoaded) && (
        <div
          className={`absolute inset-0 flex flex-col justify-end p-6 sm:p-8 transition-opacity duration-300 ${
            hasError ? 'opacity-100' : 'opacity-90'
          } ${
            fallbackType === 'front'
              ? 'bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950'
              : 'bg-gradient-to-br from-teal-900 via-slate-800 to-emerald-950'
          }`}
        >
          {/* Subtle architectural background grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px] opacity-15 pointer-events-none" />

          {/* Fallback Graphic Badge */}
          <div className="relative z-10 flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
              {fallbackType === 'front' ? (
                <Building2 className="w-5 h-5" />
              ) : fallbackType === 'waiting' ? (
                <Armchair className="w-5 h-5" />
              ) : (
                <HeartPulse className="w-5 h-5" />
              )}
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 block">
                {fallbackType === 'front'
                  ? 'Gedung Layanan Utama'
                  : fallbackType === 'waiting'
                  ? 'Fasilitas Ruang Tunggu'
                  : 'Ruang Pemeriksaan Medis'}
              </span>
              <p className="text-[11px] text-slate-300 font-medium">
                Rumah Sehat BAZNAS Palu
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dark Overlay for Text Readability (Required for real building photo) */}
      {darkOverlay && (
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/55 to-slate-900/35 pointer-events-none z-10"
          aria-hidden="true"
        />
      )}

      {/* Overlay Children Content (e.g. Header Text & Badges) */}
      {children && <div className="relative z-20 h-full">{children}</div>}
    </div>
  );
};
