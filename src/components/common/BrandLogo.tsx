import React, { useState } from 'react';
import { ASSETS } from '../../lib/assets';

interface BrandLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  textColor?: string;
  subtextColor?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  showText = false,
  textColor = 'text-slate-900',
  subtextColor = 'text-emerald-700',
}) => {
  const [imageError, setImageError] = useState(false);

  const dimensionClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 sm:w-14 sm:h-14 text-base',
    xl: 'w-16 h-16 sm:w-20 sm:h-20 text-lg',
  }[size];

  const iconSizes = {
    xs: 14,
    sm: 20,
    md: 26,
    lg: 36,
    xl: 48,
  }[size];

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {/* Logo Emblem (Image with SVG fallback) */}
      <div
        className={`${dimensionClasses} rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative bg-white border border-slate-200/80 shadow-xs`}
      >
        {!imageError ? (
          <img
            src={ASSETS.logo}
            alt="Logo Rumah Sehat BAZNAS Palu"
            width={iconSizes * 2}
            height={iconSizes * 2}
            className="w-full h-full object-contain p-0.5"
            onError={() => setImageError(true)}
            loading="eager"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white flex items-center justify-center p-1.5 border border-emerald-500/30">
            <svg
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-full drop-shadow-xs"
              aria-label="Emblem BAZNAS"
            >
              {/* Crescent Base */}
              <path
                d="M34 10C24 12 18 20 20 30C21.5 37.5 28 42 35 41C25 43 14 36 12 25C10 14 19 6 34 10Z"
                fill="#FBBF24"
              />
              {/* Medical Heart / Cross Symbol */}
              <path
                d="M26 14H32V20H38V26H32V32H26V26H20V20H26V14Z"
                fill="#FFFFFF"
              />
              <circle cx="29" cy="23" r="2.5" fill="#047857" />
            </svg>
          </div>
        )}
      </div>

      {/* Brand Text Branding */}
      {showText && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`font-black tracking-tight leading-none text-xs sm:text-sm ${textColor}`}>
              Rumah Sehat BAZNAS
            </span>
          </div>
          <p className={`text-[10px] sm:text-[11px] font-bold tracking-wider uppercase leading-tight mt-0.5 ${subtextColor}`}>
            Kota Palu
          </p>
        </div>
      )}
    </div>
  );
};
