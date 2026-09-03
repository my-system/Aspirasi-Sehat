import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  QrCode,
  ShieldCheck,
  MapPin,
  Search,
  RotateCcw,
  Users,
  ChevronDown,
  Building2,
  Sparkles,
} from 'lucide-react';

export const TopNavigation: React.FC = () => {
  const {
    mode,
    setMode,
    activeLocation,
    setActiveLocation,
    qrCodes,
    setPublicPage,
    setIsTrackingOpen,
    profiles,
    activeUser,
    switchActiveUser,
    resetDemoData,
    settings,
  } = useApp();

  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  return (
    <header
      id="main-top-navigation"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Brand & Mode Indicator */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-sm shrink-0">
            <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-xs sm:text-base font-bold text-slate-900 truncate leading-tight">
                {settings.businessName || 'Sistem Komplain & Masukan QR'}
              </h1>
              <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-700 border border-teal-200">
                QR Desk System
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate hidden sm:block">
              {mode === 'public'
                ? 'Layar Pengunjung (Hasil Scan QR Meja)'
                : `Panel Pengelola (${activeUser.role === 'owner' ? 'Owner' : 'Staff Layanan'})`}
            </p>
          </div>
        </div>

        {/* Center / Action Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Mode Switcher Pills */}
          <div
            id="mode-switcher-container"
            className="flex items-center bg-slate-100 p-0.5 sm:p-1 rounded-xl border border-slate-200"
          >
            <button
              id="switch-to-public-mode-button"
              onClick={() => {
                setMode('public');
                setPublicPage('landing');
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'public'
                  ? 'bg-white text-teal-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-3.5 h-3.5 shrink-0" />
              <span className="inline sm:hidden">Pengunjung</span>
              <span className="hidden sm:inline">Pengunjung (Scan QR)</span>
            </button>
            <button
              id="switch-to-admin-mode-button"
              onClick={() => setMode('admin')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'admin'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="inline sm:hidden">Admin</span>
              <span className="hidden sm:inline">Dashboard Admin</span>
            </button>
          </div>

          {/* If in Public Mode: Desk simulator dropdown & Track Ticket */}
          {mode === 'public' && (
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="relative">
                <button
                  id="desk-location-selector-button"
                  onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                  className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition"
                  title="Simulasi Scan Meja Pendaftaran"
                >
                  <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="hidden md:inline truncate max-w-[130px]">
                    {activeLocation ? activeLocation.label : 'Pilih Meja'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                </button>

                {isLocationDropdownOpen && (
                  <div
                    id="desk-dropdown-menu"
                    className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95"
                  >
                    <div className="px-3 py-1.5 border-b border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Simulasi Scan Meja / Titik QR
                      </p>
                    </div>
                    {qrCodes.map((loc) => (
                      <button
                        key={loc.id}
                        id={`select-desk-${loc.code}`}
                        onClick={() => {
                          setActiveLocation(loc);
                          setIsLocationDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-teal-50 transition ${
                          activeLocation?.id === loc.id
                            ? 'bg-teal-50/70 text-teal-900 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        <span className="truncate">{loc.label}</span>
                        {activeLocation?.id === loc.id && (
                          <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                id="open-ticket-tracking-button"
                onClick={() => setIsTrackingOpen(true)}
                className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition shadow-2xs"
                title="Cek Status Tiket Komplain"
              >
                <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="hidden sm:inline">Cek Tiket</span>
              </button>
            </div>
          )}

          {/* If in Admin Mode: User profile & reset */}
          {mode === 'admin' && (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="relative">
                <button
                  id="admin-user-profile-button"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 text-xs font-medium bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition"
                >
                  <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {activeUser.fullName.charAt(0)}
                  </div>
                  <span className="truncate max-w-[100px] sm:max-w-[120px] hidden xs:inline">
                    {activeUser.fullName}
                  </span>
                  <span className="text-[9px] sm:text-[10px] uppercase font-bold px-1 sm:px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                    {activeUser.role}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {isUserDropdownOpen && (
                  <div
                    id="user-dropdown-menu"
                    className="absolute right-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95"
                  >
                    <div className="px-3 py-1.5 border-b border-slate-100">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Ganti Pengguna (Role Simulation)
                      </p>
                    </div>
                    {profiles.map((p) => (
                      <button
                        key={p.id}
                        id={`switch-user-${p.id}`}
                        onClick={() => {
                          switchActiveUser(p);
                          setIsUserDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-indigo-50 transition ${
                          activeUser.id === p.id
                            ? 'bg-indigo-50 text-indigo-900 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <p className="truncate font-medium">{p.fullName}</p>
                          <p className="text-[10px] text-slate-500 capitalize">{p.role}</p>
                        </div>
                        {activeUser.id === p.id && (
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                id="reset-demo-data-button"
                onClick={() => {
                  if (confirm('Kembalikan semua data ke kondisi demo awal?')) {
                    resetDemoData();
                  }
                }}
                title="Reset Data Demo"
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
