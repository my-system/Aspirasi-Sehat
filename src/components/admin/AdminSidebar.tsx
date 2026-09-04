import React, { useState, useEffect, useRef } from 'react';
import { useApp, AdminTab } from '../../context/AppContext';
import {
  LayoutDashboard,
  AlertCircle,
  Lightbulb,
  Star,
  Layers,
  QrCode,
  FileSpreadsheet,
  Users,
  Settings,
  ArrowUpRight,
  Search,
  X,
  ChevronRight,
  ChevronDown,
  Menu,
  ShieldAlert,
  Sparkles,
  SlidersHorizontal,
  LogOut,
} from 'lucide-react';

interface NavItem {
  id: AdminTab;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeColor?: string;
  hasUrgentAlert?: boolean;
}

interface NavGroup {
  key: string;
  groupTitle: string;
  items: NavItem[];
}

export const AdminSidebar: React.FC = () => {
  const {
    adminTab,
    setAdminTab,
    complaints,
    suggestions,
    ratings,
    servicePoints,
    qrCodes,
    profiles,
    setMode,
    setPublicPage,
    activeUser,
    logout,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const horizontalNavRef = useRef<HTMLDivElement>(null);

  // Counters
  const newComplaintsCount = complaints.filter((c) => c.status === 'baru').length;
  const urgentComplaintsCount = complaints.filter(
    (c) => c.status !== 'selesai' && (c.urgency === 'kritis' || c.urgency === 'tinggi')
  ).length;
  const newSuggestionsCount = suggestions.filter((s) => s.status === 'baru').length;

  const avgRating =
    ratings.length > 0
      ? (ratings.reduce((acc, r) => acc + r.averageScore, 0) / ratings.length).toFixed(1)
      : '5.0';

  // Navigation Groups Definition
  const navGroups: NavGroup[] = [
    {
      key: 'layanan',
      groupTitle: 'Layanan & Aduan Masuk',
      items: [
        {
          id: 'overview',
          label: 'Ringkasan Overview',
          shortLabel: 'Overview',
          description: 'Metrik statistik & ringkasan aktivitas',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: 'komplain',
          label: 'Manajemen Komplain',
          shortLabel: 'Komplain',
          description: 'Kelola respon keluhan & status tiket',
          icon: <AlertCircle className="w-4 h-4" />,
          badge: newComplaintsCount > 0 ? `${newComplaintsCount} Baru` : undefined,
          badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
          hasUrgentAlert: urgentComplaintsCount > 0,
        },
        {
          id: 'masukan',
          label: 'Masukan & Saran',
          shortLabel: 'Masukan',
          description: 'Ide & masukan dari pengunjung',
          icon: <Lightbulb className="w-4 h-4" />,
          badge: newSuggestionsCount > 0 ? `${newSuggestionsCount} Baru` : undefined,
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        },
        {
          id: 'rating',
          label: 'Rating Kepuasan',
          shortLabel: 'Rating',
          description: 'Indeks kepuasan per aspek pelayanan',
          icon: <Star className="w-4 h-4" />,
          badge: `★ ${avgRating}`,
          badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
        },
      ],
    },
    {
      key: 'titik-layanan',
      groupTitle: 'Titik Layanan & QR Meja',
      items: [
        {
          id: 'qr-generator',
          label: 'QR Code Meja / Titik',
          shortLabel: 'QR Meja',
          description: 'Generate & cetak stiker QR siap tempel',
          icon: <QrCode className="w-4 h-4" />,
          badge: `${qrCodes.length} Titik`,
          badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
        },
        {
          id: 'poin-layanan',
          label: 'Poin Layanan & Kategori',
          shortLabel: 'Poin Layanan',
          description: 'Master aspek penilaian & loket meja',
          icon: <Layers className="w-4 h-4" />,
          badge: `${servicePoints.length} Aspek`,
          badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
        },
      ],
    },
    {
      key: 'administrasi',
      groupTitle: 'Sistem & Laporan',
      items: [
        {
          id: 'laporan',
          label: 'Laporan & Ekspor Data',
          shortLabel: 'Laporan',
          description: 'Ekspor Excel XLS, CSV & cetak rekap',
          icon: <FileSpreadsheet className="w-4 h-4" />,
        },
        {
          id: 'staff',
          label: 'Manajemen Petugas',
          shortLabel: 'Petugas',
          description: 'Pengaturan akun staf penangan tiket',
          icon: <Users className="w-4 h-4" />,
          badge: `${profiles.length} Akun`,
          badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
        },
        {
          id: 'pengaturan',
          label: 'Pengaturan Umum',
          shortLabel: 'Pengaturan',
          description: 'Profil instansi, nomor WA & logo',
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
  ];

  // Flattened items for easy lookup
  const allNavItems = navGroups.flatMap((g) => g.items);
  const currentActiveItem = allNavItems.find((it) => it.id === adminTab) || allNavItems[0];
  const currentActiveGroup = navGroups.find((g) => g.items.some((it) => it.id === adminTab));

  // Filtered groups based on search query
  const filteredGroups = navGroups
    .map((group) => {
      if (!searchQuery.trim()) return group;
      const query = searchQuery.toLowerCase();
      const matchedItems = group.items.filter(
        (it) =>
          it.label.toLowerCase().includes(query) ||
          it.shortLabel.toLowerCase().includes(query) ||
          it.description.toLowerCase().includes(query)
      );
      return {
        ...group,
        items: matchedItems,
      };
    })
    .filter((group) => group.items.length > 0);

  // Auto-scroll active item into view on mobile horizontal navbar
  useEffect(() => {
    const el = document.getElementById(`mobile-pill-${adminTab}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [adminTab]);

  const handleSelectTab = (tabId: AdminTab) => {
    setAdminTab(tabId);
    setIsMobileDrawerOpen(false);
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. MOBILE & TABLET TOP NAVIGATION BAR (< lg) */}
      {/* ========================================================================= */}
      <div className="lg:hidden w-full bg-white border-b border-slate-200 px-3 py-2.5 space-y-2 sticky top-[57px] z-30 shadow-2xs backdrop-blur-md bg-white/95">
        {/* Mobile Header: Current Active Tab & "Pilih Menu" Action Button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              {currentActiveItem.icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                  {currentActiveGroup?.groupTitle.split('&')[0].trim()}
                </span>
                {currentActiveItem.badge && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${
                      currentActiveItem.badgeColor || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {currentActiveItem.badge}
                  </span>
                )}
              </div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {currentActiveItem.label}
              </h2>
            </div>
          </div>

          <button
            type="button"
            id="btn-open-mobile-admin-drawer"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition shrink-0 active:scale-95 cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>Pilih Menu</span>
            {(newComplaintsCount > 0 || newSuggestionsCount > 0) && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            )}
          </button>
        </div>

        {/* Mobile Quick Horizontal Scroll Strip */}
        <div
          ref={horizontalNavRef}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-3 px-3 touch-pan-x no-scrollbar"
        >
          {allNavItems.map((item) => {
            const isActive = adminTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-pill-${item.id}`}
                onClick={() => handleSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition active:scale-95 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/80'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-500'}>
                  {item.icon}
                </span>
                <span>{item.shortLabel}</span>
                {item.badge && (
                  <span
                    className={`ml-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : item.badgeColor || 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Urgent Alert on Mobile if any */}
        {urgentComplaintsCount > 0 && adminTab !== 'komplain' && (
          <button
            onClick={() => handleSelectTab('komplain')}
            className="w-full p-2 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800 flex items-center justify-between gap-2 active:bg-rose-100 transition text-left"
          >
            <div className="flex items-center gap-1.5 truncate">
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
              <span className="truncate">
                {urgentComplaintsCount} Komplain mendesak butuh respon
              </span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          </button>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. MOBILE DRAWER / BOTTOM SHEET MODAL */}
      {/* ========================================================================= */}
      {isMobileDrawerOpen && (
        <div
          id="mobile-admin-drawer-backdrop"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end justify-center p-0 lg:hidden animate-in fade-in duration-150"
          onClick={() => setIsMobileDrawerOpen(false)}
        >
          <div
            id="mobile-admin-drawer-sheet"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-200"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Menu Pengelola Admin</h3>
                  <p className="text-[11px] text-slate-500">Pilih modul yang ingin diakses</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Filter inside Drawer */}
            <div className="p-3 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu admin..."
                  className="w-full text-xs pl-9 pr-8 py-2 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-hidden"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Categorized List of Items */}
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {filteredGroups.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  <p>Tidak ada menu yang sesuai dengan "{searchQuery}"</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-2 px-3 py-1 bg-slate-100 rounded-lg text-indigo-600 font-bold hover:bg-slate-200"
                  >
                    Reset Pencarian
                  </button>
                </div>
              ) : (
                filteredGroups.map((group) => (
                  <div key={group.key} className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">
                      {group.groupTitle}
                    </p>
                    <div className="space-y-1">
                      {group.items.map((item) => {
                        const isActive = adminTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleSelectTab(item.id)}
                            className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between gap-3 ${
                              isActive
                                ? 'bg-indigo-50 border border-indigo-200 shadow-2xs font-bold text-indigo-900'
                                : 'hover:bg-slate-50 text-slate-700 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`p-2 rounded-lg ${
                                  isActive
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {item.icon}
                              </span>
                              <div className="truncate">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {item.label}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {item.description}
                                </p>
                              </div>
                            </div>

                            {item.badge && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                                  item.badgeColor || 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer Shortcut */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('public');
                    setPublicPage('landing');
                    window.history.pushState(null, '', '/');
                    setIsMobileDrawerOpen(false);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-xs font-bold text-teal-800 transition shadow-2xs"
                >
                  <QrCode className="w-4 h-4 text-teal-600" />
                  <span>Simulasi Form Pengunjung</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition"
                >
                  Tutup
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  logout();
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar dari Panel Admin (Logout)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. DESKTOP PERMANENT SIDEBAR (>= lg) */}
      {/* ========================================================================= */}
      <aside
        id="admin-sidebar"
        className="hidden lg:flex w-64 xl:w-72 shrink-0 bg-white border-r border-slate-200 p-4 flex-col justify-between min-h-[calc(100vh-65px)] select-none"
      >
        <div className="space-y-4">
          {/* Sidebar Top Title */}
          <div className="flex items-center justify-between px-2">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Panel Pengelola
              </p>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <span>Navigasi Admin</span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
              </h2>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
              9 Modul
            </span>
          </div>

          {/* Quick Search Filter */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari modul admin..."
              className="w-full text-xs pl-8 pr-7 py-2 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-hidden transition placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                title="Hapus pencarian"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Urgent Attention Alert Banner */}
          {urgentComplaintsCount > 0 && (
            <button
              onClick={() => setAdminTab('komplain')}
              className="w-full text-left p-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition flex items-center gap-2 text-rose-900 text-xs font-semibold group cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
              </span>
              <span className="flex-1 truncate">
                {urgentComplaintsCount} Komplain mendesak butuh respon!
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-rose-400 group-hover:text-rose-700 group-hover:translate-x-0.5 transition" />
            </button>
          )}

          {/* Categorized Nav Groups */}
          <nav className="space-y-4">
            {filteredGroups.length === 0 ? (
              <div className="p-4 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                <p>Tidak ada menu cocok dengan "{searchQuery}"</p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-indigo-600 font-bold hover:underline"
                >
                  Tampilkan semua menu
                </button>
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.key} className="space-y-1">
                  <div className="px-2 py-1 flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {group.groupTitle}
                    </p>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {group.items.length}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const isActive = adminTab === item.id;
                      return (
                        <button
                          key={item.id}
                          id={`admin-nav-${item.id}`}
                          onClick={() => setAdminTab(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition group cursor-pointer ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-950 font-bold border border-indigo-200 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                          }`}
                          title={item.description}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`transition-colors shrink-0 ${
                                isActive
                                  ? 'text-indigo-600'
                                  : 'text-slate-400 group-hover:text-slate-700'
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </div>

                          {item.badge !== undefined && (
                            <span
                              className={`ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                                item.badgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </nav>
        </div>

        {/* Footer info & Public Preview Shortcut */}
        <div className="pt-4 mt-4 border-t border-slate-100 space-y-2.5">
          <button
            id="btn-preview-public-from-sidebar"
            onClick={() => {
              setMode('public');
              setPublicPage('landing');
              window.history.pushState(null, '', '/');
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 hover:text-teal-900 text-slate-700 text-xs font-semibold border border-slate-200 hover:border-teal-200 transition group cursor-pointer shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-teal-600 group-hover:scale-110 transition" />
              <span>Lihat Form Pengunjung</span>
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition" />
          </button>

          {/* Active Logged-in Staff Info Card */}
          <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0 shadow-2xs">
              {activeUser.fullName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate">{activeUser.fullName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9px] uppercase font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                  {activeUser.role}
                </span>
                <span className="text-[10px] text-slate-400">&bull; Aktif</span>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button
            id="btn-sidebar-logout"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition cursor-pointer shadow-2xs active:scale-98"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar dari Panel (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
};
