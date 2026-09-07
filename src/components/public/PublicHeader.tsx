import React from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Search, HeartPulse } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ASSETS } from '../../lib/assets';

export const PublicHeader: React.FC = () => {
  const { settings, activeLocation, setIsTrackingOpen } = useApp();

  return (
    <div id="public-view-header" className="mb-6 sm:mb-8">
      {/* Hero Banner — full-bleed foto gedung dengan gradient overlay kuat */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-xl min-h-[320px] sm:min-h-[380px] flex flex-col justify-between">
        {/* Background photo */}
        <img
          src={ASSETS.fotoTampakDepan}
          alt="Gedung Klinik Pratama Rumah Sehat BAZNAS Palu"
          className="absolute inset-0 w-full h-full object-cover object-center"
          loading="eager"
        />
        {/* Gradient overlay — lebih gelap di bawah untuk readability teks */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-900/60 to-slate-950/90 pointer-events-none" />

        {/* Content layer */}
        <div className="relative z-10 flex flex-col justify-between h-full p-5 sm:p-8 lg:p-10 min-h-[320px] sm:min-h-[380px]">
          {/* Top: brand pill + location pill */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand pill */}
            <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10 shadow-sm">
              <BrandLogo size="sm" showText={true} textColor="text-white" subtextColor="text-emerald-300" />
            </div>

            {/* Live location pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/70 backdrop-blur-md border border-emerald-400/40 text-emerald-200 text-xs font-semibold shadow-sm">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate max-w-[180px] sm:max-w-none">
                {activeLocation ? activeLocation.label : 'Meja Pendaftaran & Rekam Medis'}
              </span>
            </div>
          </div>

          {/* Center: headline besar */}
          <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
            {/* Decorative badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold uppercase tracking-wider mb-4">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Aspirasi Sehat — Sistem Masukan Layanan</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-lg max-w-2xl">
              Bagaimana pengalaman Anda di{' '}
              <span className="text-emerald-400">{settings.businessName || 'Rumah Sehat BAZNAS Palu'}</span>{' '}
              hari ini?
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg font-normal drop-shadow">
              Masukan Anda membantu kami memberikan pelayanan kesehatan yang lebih baik untuk masyarakat.
            </p>
          </div>

          {/* Bottom: cek tiket shortcut & Live Metrics */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              id="header-tracking-open-btn"
              onClick={() => setIsTrackingOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 backdrop-blur-md border border-white/25 text-xs sm:text-sm text-white font-semibold transition-all duration-200 cursor-pointer shadow-xs active:scale-[0.98] group"
            >
              <Search className="w-3.5 h-3.5 text-emerald-300 group-hover:scale-110 transition-transform" />
              <span>Punya Nomor Tiket? Cek Status Penanganan</span>
            </button>

            {/* Quick Metrics Tag */}
            <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-300 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Layanan Terbuka &amp; Bebas Biaya Bagi Mustahik &bull; Respons Terpantau</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
