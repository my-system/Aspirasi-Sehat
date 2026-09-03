import React from 'react';
import { useApp } from '../../context/AppContext';
import { MapPin, Search } from 'lucide-react';

export const PublicHeader: React.FC = () => {
  const { settings, activeLocation, setIsTrackingOpen } = useApp();

  return (
    <div id="public-view-header" className="mb-6 sm:mb-8 text-center px-1">
      {/* Location Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-3 shadow-2xs">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600"></span>
        </span>
        <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
        <span className="truncate max-w-[240px] sm:max-w-none">
          {activeLocation ? activeLocation.label : 'Meja Pendaftaran Utama'}
        </span>
      </div>

      <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
        {settings.businessName}
      </h1>
      <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        {settings.welcomeMessage}
      </p>

      {/* Mobile Quick Track Pill */}
      <div className="mt-3.5 sm:hidden">
        <button
          id="mobile-tracking-open-btn"
          onClick={() => setIsTrackingOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-teal-200 shadow-2xs text-xs text-teal-800 font-semibold active:bg-teal-50 transition"
        >
          <Search className="w-3.5 h-3.5 text-teal-600" />
          <span>Punya No. Tiket? Cek Status</span>
        </button>
      </div>
    </div>
  );
};
