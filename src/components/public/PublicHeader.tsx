import React from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Search } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ClinicImage } from '../common/ClinicImage';

export const PublicHeader: React.FC = () => {
  const { settings, activeLocation, setIsTrackingOpen } = useApp();

  return (
    <div id="public-view-header" className="mb-6 sm:mb-8">
      {/* Hero Banner with Clinic Front Photo Background and Dark Overlay */}
      <ClinicImage
        src="/images/foto-tampak-depan.jpg"
        alt="Foto Gedung Tampak Depan Rumah Sehat BAZNAS Palu"
        fallbackType="front"
        priority={true}
        darkOverlay={true}
        className="rounded-3xl border border-slate-200/60 shadow-lg text-white"
      >
        <div className="p-6 sm:p-10 flex flex-col justify-between min-h-[260px] sm:min-h-[290px]">
          {/* Top Brand Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/10 shadow-xs flex items-center gap-2.5">
              <BrandLogo size="sm" showText={true} textColor="text-white" subtextColor="text-emerald-300" />
            </div>

            {/* Location Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 backdrop-blur-md border border-emerald-400/40 text-emerald-200 text-xs font-semibold shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate max-w-[200px] sm:max-w-none">
                {activeLocation ? activeLocation.label : 'Meja Pendaftaran & Rekam Medis'}
              </span>
            </div>
          </div>

          {/* Central Hero Headline & Subtext */}
          <div className="my-auto pt-6 pb-2 text-left sm:text-center max-w-2xl mx-auto">
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight leading-snug drop-shadow-sm">
              Bagaimana pengalaman Anda di Rumah Sehat BAZNAS Palu hari ini?
            </h1>
            <p className="mt-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed font-normal drop-shadow-xs max-w-xl mx-auto">
              Masukan Anda membantu kami memberikan pelayanan kesehatan yang lebih baik
            </p>
          </div>

          {/* Bottom Row - Cek Tiket Shortcut on Mobile/Desktop */}
          <div className="pt-2 flex items-center justify-between sm:justify-center">
            <button
              id="header-tracking-open-btn"
              onClick={() => setIsTrackingOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 backdrop-blur-md border border-white/20 text-xs text-white font-semibold transition cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <Search className="w-3.5 h-3.5 text-emerald-300" />
              <span>Punya Nomor Tiket? Cek Status Penanganan</span>
            </button>
          </div>
        </div>
      </ClinicImage>
    </div>
  );
};

