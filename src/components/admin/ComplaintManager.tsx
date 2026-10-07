import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertCircle,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  User,
  MapPin,
  Calendar,
  Eye,
  MessageSquare,
  ExternalLink,
  ChevronDown,
  X,
  ShieldAlert,
  RefreshCw,
  Database,
  MessageCircle,
  Download,
  ZoomIn,
  Printer,
  FileCheck,
  Building2,
} from 'lucide-react';
import { Complaint, ComplaintStatus } from '../../types';
import {
  computeComplaintSLA,
  createWhatsAppFollowUpUrl,
  formatIndonesianWhatsAppNumber,
  playNotificationChime,
} from '../../lib/interactionUtils';

export const ComplaintManager: React.FC = () => {
  const {
    complaints,
    updateComplaint,
    servicePoints,
    profiles,
    activeUser,
    selectedComplaintDetail,
    setSelectedComplaintDetail,
    isCloudConnected,
    isSyncingCloud,
    cloudTableStatus,
    syncDataFromCloud,
    addToast,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [categoryFilter, setCategoryFilter] = useState<string>('semua');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('semua');
  const [dateRangeFilter, setDateRangeFilter] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Editing state for drawer
  const [editingStatus, setEditingStatus] = useState<ComplaintStatus>('baru');
  const [editingNotes, setEditingNotes] = useState('');
  const [editingHandledBy, setEditingHandledBy] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [isPrintIncidentOpen, setIsPrintIncidentOpen] = useState(false);

  const openDetail = (complaint: Complaint) => {
    setSelectedComplaintDetail(complaint);
    setEditingStatus(complaint.status);
    setEditingNotes(complaint.adminNotes || '');
    setEditingHandledBy(complaint.handledBy || activeUser.id);
  };

  const closeDetail = () => {
    setSelectedComplaintDetail(null);
  };

  const handleSaveDetail = async () => {
    if (!selectedComplaintDetail) return;
    setIsSaving(true);
    try {
      const staff = profiles.find((p) => p.id === editingHandledBy);
      await updateComplaint(selectedComplaintDetail.id, {
        status: editingStatus,
        adminNotes: editingNotes.trim() || undefined,
        handledBy: editingHandledBy,
        handledByName: staff ? staff.fullName : undefined,
      });
      // Update local modal state
      setSelectedComplaintDetail({
        ...selectedComplaintDetail,
        status: editingStatus,
        adminNotes: editingNotes.trim() || undefined,
        handledBy: editingHandledBy,
        handledByName: staff ? staff.fullName : undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Filter complaints
  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter !== 'semua' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'semua' && c.servicePointId !== categoryFilter) return false;
    if (urgencyFilter !== 'semua' && (c.urgency || 'normal') !== urgencyFilter) return false;
    if (dateRangeFilter !== 'semua') {
      const createdTime = new Date(c.createdAt).getTime();
      const now = Date.now();
      if (dateRangeFilter === 'hari-ini' && now - createdTime > 24 * 60 * 60 * 1000) return false;
      if (dateRangeFilter === '7hari' && now - createdTime > 7 * 24 * 60 * 60 * 1000) return false;
      if (dateRangeFilter === '30hari' && now - createdTime > 30 * 24 * 60 * 60 * 1000) return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTicket = c.ticketNumber.toLowerCase().includes(q);
      const matchDesc = c.description.toLowerCase().includes(q);
      const matchReporter = (c.reporterName || '').toLowerCase().includes(q);
      const matchLoc = (c.locationLabel || '').toLowerCase().includes(q);
      return matchTicket || matchDesc || matchReporter || matchLoc;
    }
    return true;
  });

  const getStatusBadge = (status: ComplaintStatus) => {
    switch (status) {
      case 'baru':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-200">
            <Clock className="w-3 h-3 text-rose-600" />
            <span>Baru</span>
          </span>
        );
      case 'diproses':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
            <Clock className="w-3 h-3 text-blue-600 animate-spin" />
            <span>Diproses</span>
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Selesai</span>
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            <XCircle className="w-3 h-3 text-slate-500" />
            <span>Ditolak</span>
          </span>
        );
    }
  };

  return (
    <div id="complaint-manager-page" className="space-y-5">
      {/* Header and Counters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Masukan &amp; Komplain Pelayanan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau dan tindak lanjuti setiap laporan keluhan pengunjung yang masuk via scan meja.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isCloudConnected ? (
            cloudTableStatus.tablesReady ? (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"
                title="Database Supabase aktif & siap menerima data dari HP pengunjung."
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <Database className="w-3.5 h-3.5 text-emerald-600" />
                <span>Supabase Cloud Terhubung</span>
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-900 border border-rose-200"
                title="Supabase terhubung tapi tabel 'complaints' belum dibuat di Supabase SQL Editor."
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <Database className="w-3.5 h-3.5 text-rose-600" />
                <span>Tabel Supabase Belum Dibuat</span>
              </span>
            )
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200"
              title="Aplikasi berjalan dalam mode penyimpanan browser lokal. Masukkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di Vercel agar komplain dari HP pengunjung langsung tersimpan di Cloud Database."
            >
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>Penyimpanan Browser Lokal</span>
            </span>
          )}

          <button
            type="button"
            onClick={async () => {
              await syncDataFromCloud();
              addToast({
                type: 'info',
                title: 'Pembaruan Selesai',
                message: isCloudConnected
                  ? cloudTableStatus.tablesReady
                    ? 'Data komplain telah disinkronkan dengan database Supabase Cloud.'
                    : 'Tabel complaints belum ada di Supabase. Silakan buat tabel di SQL Editor.'
                  : 'Data lokal telah diperbarui.',
              });
            }}
            disabled={isSyncingCloud}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer disabled:opacity-50"
            title="Muat ulang data komplain terbaru"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isSyncingCloud ? 'animate-spin' : ''}`} />
            <span>{isSyncingCloud ? 'Menyinkronkan...' : 'Sinkronkan Data'}</span>
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-900 text-xs font-bold border border-slate-200">
            <span className="text-slate-500">Total:</span>
            <span>{complaints.length} Tiket</span>
          </div>
        </div>
      </div>

      {/* Supabase Table Missing Warning Banner */}
      {isCloudConnected && !cloudTableStatus.tablesReady && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0 border border-amber-300">
              <ShieldAlert className="w-5 h-5 text-amber-800" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-amber-950">
                  Wajib Buat Tabel Database di Supabase
                </h4>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                  Perlu Tindakan Sekali Saja
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                Koneksi ke Supabase berhasil, namun tabel <code className="font-mono font-bold bg-white/70 px-1 py-0.5 rounded">public.complaints</code> belum dibuat di project Supabase Anda. Akibatnya komplain dari HP pengunjung belum bisa disimpan ke cloud.
              </p>
              <p className="text-xs text-amber-900 font-semibold mt-1">
                👉 <strong>Solusi:</strong> Buka <strong>Supabase Dashboard &gt; SQL Editor</strong>, lalu jalankan script dari berkas <span className="font-mono bg-white/70 px-1.5 py-0.5 rounded border border-amber-300">supabase_schema.sql</span> di repositori Anda.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'semua', label: 'Semua Status', count: complaints.length },
            { id: 'baru', label: 'Baru (Perlu Respon)', count: complaints.filter((c) => c.status === 'baru').length },
            { id: 'diproses', label: 'Sedang Diproses', count: complaints.filter((c) => c.status === 'diproses').length },
            { id: 'selesai', label: 'Selesai', count: complaints.filter((c) => c.status === 'selesai').length },
            { id: 'ditolak', label: 'Ditolak', count: complaints.filter((c) => c.status === 'ditolak').length },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`filter-status-${tab.id}`}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white font-bold shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  statusFilter === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search & Category dropdown */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              id="search-complaint-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan no tiket, nama pelapor, isi keluhan..."
              className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-indigo-600 outline-hidden transition"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              id="select-category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-indigo-600 outline-hidden transition"
            >
              <option value="semua">Semua Kategori Poin Layanan</option>
              {servicePoints.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Secondary filters: Urgensi & Waktu */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Tingkat Urgensi
            </label>
            <select
              id="select-urgency-filter"
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-600 outline-hidden"
            >
              <option value="semua">Semua Urgensi</option>
              <option value="kritis">🔴 Kritis (Mendesak)</option>
              <option value="tinggi">🟠 Tinggi</option>
              <option value="normal">⚪ Normal</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Rentang Waktu
            </label>
            <select
              id="select-daterange-filter"
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
              className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-600 outline-hidden"
            >
              <option value="semua">Semua Waktu</option>
              <option value="hari-ini">Hari Ini (24 Jam)</option>
              <option value="7hari">7 Hari Terakhir</option>
              <option value="30hari">30 Hari Terakhir</option>
            </select>
          </div>

          <div className="col-span-2 flex items-end justify-end">
            {(statusFilter !== 'semua' || categoryFilter !== 'semua' || urgencyFilter !== 'semua' || dateRangeFilter !== 'semua' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('semua');
                  setCategoryFilter('semua');
                  setUrgencyFilter('semua');
                  setDateRangeFilter('semua');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition"
              >
                Reset Semua Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Complaint List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredComplaints.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-sm font-semibold text-slate-700">
              Tidak ada tiket komplain yang sesuai filter
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Ubah kata kunci pencarian atau ganti status filter di atas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">No. Tiket &amp; Tanggal</th>
                  <th className="py-3 px-4">Kategori &amp; Lokasi</th>
                  <th className="py-3 px-4">Uraian Komplain</th>
                  <th className="py-3 px-4">Pelapor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {filteredComplaints.map((c) => (
                  <tr
                    key={c.id}
                    id={`complaint-row-${c.id}`}
                    className="hover:bg-slate-50/60 transition group cursor-pointer"
                    onClick={() => openDetail(c)}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">
                        {c.ticketNumber}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {new Date(c.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">
                        {c.servicePointName}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="truncate max-w-[150px]">
                          {c.locationLabel || 'Meja Utama'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="line-clamp-2 leading-relaxed text-slate-800">
                        {c.description}
                      </p>
                      {c.photoUrl && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600 font-semibold mt-1">
                          [Ada Foto Bukti]
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800">
                        {c.reporterName || 'Anonim'}
                      </div>
                      {c.reporterContact && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {c.reporterContact}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(c.status)}
                        {c.status !== 'selesai' && c.status !== 'ditolak' && (() => {
                          const sla = computeComplaintSLA(c.createdAt, c.status);
                          return (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded border inline-flex items-center gap-1 w-fit ${sla.badgeClass}`}
                              title={`Waktu sejak dilaporkan: ${sla.ageHours} jam`}
                            >
                              <Clock className="w-2.5 h-2.5 shrink-0" />
                              <span>{sla.label}</span>
                            </span>
                          );
                        })()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(c);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tindak Lanjut</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Complaint Detail & Action Modal / Drawer */}
      {selectedComplaintDetail && (
        <div
          id="complaint-detail-modal"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-mono font-bold">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-black text-slate-900">
                      {selectedComplaintDetail.ticketNumber}
                    </span>
                    {getStatusBadge(selectedComplaintDetail.status)}
                  </div>
                  <p className="text-xs text-slate-500">
                    Kategori: {selectedComplaintDetail.servicePointName} • Dilaporkan {new Date(selectedComplaintDetail.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
              <button
                id="close-detail-modal"
                onClick={closeDetail}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              {/* Report Description Box */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Uraian Komplain Pengunjung
                </label>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                  {selectedComplaintDetail.description}
                </div>
              </div>

              {/* Photo Evidence if attached */}
              {selectedComplaintDetail.photoUrl && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Lampiran Foto Bukti
                    </label>
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(selectedComplaintDetail.photoUrl || null)}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold inline-flex items-center gap-1 transition"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Perbesar / Unduh Foto</span>
                    </button>
                  </div>
                  <div
                    onClick={() => setLightboxPhoto(selectedComplaintDetail.photoUrl || null)}
                    className="rounded-xl border border-slate-200 overflow-hidden inline-block cursor-pointer hover:opacity-90 transition relative group shadow-2xs"
                  >
                    <img
                      src={selectedComplaintDetail.photoUrl}
                      alt="Foto Bukti"
                      className="max-h-60 object-contain rounded-xl"
                    />
                    <div className="absolute inset-0 bg-slate-900/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold gap-1.5">
                      <ZoomIn className="w-4 h-4" />
                      <span>Klik untuk Memperbesar</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Reporter Info Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">
                    Pelapor
                  </span>
                  <span className="text-slate-900 font-bold text-sm">
                    {selectedComplaintDetail.reporterName || 'Anonim'}
                  </span>
                  {selectedComplaintDetail.isAnonymous && (
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                      Dirahasiakan
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">
                    Kontak WhatsApp / HP
                  </span>
                  {selectedComplaintDetail.reporterContact ? (
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="text-slate-900 font-bold font-mono">
                        {selectedComplaintDetail.reporterContact}
                      </span>
                      <a
                        href={`https://wa.me/${formatIndonesianWhatsAppNumber(selectedComplaintDetail.reporterContact)}?text=Halo%20kami%20dari%20Rumah%20Sehat%20BAZNAS%20Palu%20mengenai%20tiket%20${selectedComplaintDetail.ticketNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold hover:bg-emerald-100 transition"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Chat WA</span>
                      </a>
                    </div>
                  ) : (
                    <span className="text-slate-400 italic">Tidak dicantumkan (Anonim)</span>
                  )}
                </div>
              </div>

              {/* Action Form: Change Status & Write Follow-up Notes */}
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Tindak Lanjut Pengawas / Petugas
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      Perbarui Status Tiket *
                    </label>
                    <select
                      id="update-status-select"
                      value={editingStatus}
                      onChange={(e) => setEditingStatus(e.target.value as ComplaintStatus)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:border-indigo-600 outline-hidden"
                    >
                      <option value="baru">Baru (Belum Ditindaklanjuti)</option>
                      <option value="diproses">Sedang Diproses / Investigasi</option>
                      <option value="selesai">Selesai (Sudah Dibereskan)</option>
                      <option value="ditolak">Ditolak (Di luar jangkauan / hoax)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      Petugas Penanggung Jawab
                    </label>
                    <select
                      id="assign-staff-select"
                      value={editingHandledBy}
                      onChange={(e) => setEditingHandledBy(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:border-indigo-600 outline-hidden"
                    >
                      {profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.fullName} ({p.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    Catatan Solusi / Tindak Lanjut (Dapat Dilihat Pelapor Saat Cek Tiket)
                  </label>
                  <textarea
                    id="admin-notes-textarea"
                    rows={3}
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    placeholder="Tuliskan tindakan yang diambil (misal: Sudah dikonfirmasi ke petugas loket, AC telah diperbaiki oleh teknisi, dsb)..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:border-indigo-600 outline-hidden"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {selectedComplaintDetail.reporterContact && (
                  <a
                    href={createWhatsAppFollowUpUrl(selectedComplaintDetail.reporterContact, {
                      ticketNumber: selectedComplaintDetail.ticketNumber,
                      reporterName: selectedComplaintDetail.reporterName,
                      servicePointName: selectedComplaintDetail.servicePointName,
                      status: editingStatus,
                      adminNotes: editingNotes.trim() || selectedComplaintDetail.adminNotes,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                    title="Kirim template pesan resmi terkait komplain ini ke WhatsApp pasien"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Kabari Pasien via WA</span>
                  </a>
                )}

                <button
                  type="button"
                  id="btn-print-incident-sheet"
                  onClick={() => setIsPrintIncidentOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                  title="Cetak Berita Acara resmi untuk arsip akreditasi RS"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>Cetak Berita Acara</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeDetail}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Batal
                </button>
                <button
                  type="button"
                  id="btn-save-complaint-followup"
                  disabled={isSaving}
                  onClick={handleSaveDetail}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold transition shadow-xs flex items-center gap-2"
                >
                  {isSaving && (
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                  )}
                  <span>{isSaving ? 'Menyimpan ke Cloud...' : 'Simpan Perubahan'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal for Photo Evidence */}
      {lightboxPhoto && (
        <div
          id="photo-lightbox-modal"
          className="fixed inset-0 z-70 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between p-3.5 bg-slate-900/95 border-b border-slate-800 text-white text-xs">
              <span className="font-semibold text-slate-200">
                Foto Bukti Komplain - Tiket {selectedComplaintDetail?.ticketNumber}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxPhoto}
                  download={`Foto_Bukti_${selectedComplaintDetail?.ticketNumber || 'Komplain'}.jpg`}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Foto</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
                  title="Tutup Preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-3 overflow-auto flex items-center justify-center max-h-[80vh]">
              <img
                src={lightboxPhoto}
                alt="Foto Bukti Ukuran Penuh"
                className="max-h-[75vh] w-auto object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      )}

      {/* Official Printable Incident & Resolution Sheet (Berita Acara Komplain Pasien) */}
      {isPrintIncidentOpen && selectedComplaintDetail && (
        <div
          id="print-incident-modal"
          className="fixed inset-0 z-80 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
            {/* Non-print action header */}
            <div className="no-print p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Lembar Berita Acara Penanganan Komplain
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintIncidentOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                  title="Tutup Lembar Berita Acara"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Sheet Body */}
            <div className="p-6 sm:p-8 text-slate-900 text-xs space-y-4 print:p-0 print:m-0 print:text-black">
              {/* Hospital Letterhead */}
              <div className="text-center pb-4 border-b-2 border-slate-900">
                <h2 className="text-base font-black tracking-wide uppercase text-slate-900">
                  KLINIK PRATAMA RUMAH SEHAT BAZNAS PALU
                </h2>
                <p className="text-[11px] text-slate-700 mt-0.5">
                  Jl. Veteran No. 45, Lasoani, Mantikulore, Kota Palu, Sulawesi Tengah
                </p>
                <p className="text-[10px] text-slate-500">
                  Layanan Kesehatan Mustahik &amp; Masyarakat Dhuafa &bull; Unit Penjaminan Mutu &bull; WA: 0812-4200-8800
                </p>
              </div>

              {/* Title */}
              <div className="text-center pt-1">
                <h3 className="text-sm font-bold uppercase tracking-wider underline">
                  BERITA ACARA TINDAK LANJUT PENGADUAN PASIEN
                </h3>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                  No. Dokumen: BA-KMP/{selectedComplaintDetail.ticketNumber}
                </p>
              </div>

              {/* Meta table */}
              <table className="w-full border-collapse border border-slate-300 text-[11px]">
                <tbody>
                  <tr>
                    <td className="w-1/3 p-2 font-bold bg-slate-50 border border-slate-300">Nomor Tiket Pengaduan</td>
                    <td className="p-2 font-mono font-bold border border-slate-300">{selectedComplaintDetail.ticketNumber}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold bg-slate-50 border border-slate-300">Waktu Masuk Laporan</td>
                    <td className="p-2 border border-slate-300">{new Date(selectedComplaintDetail.createdAt).toLocaleString('id-ID')}</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold bg-slate-50 border border-slate-300">Unit Layanan / Lokasi Meja</td>
                    <td className="p-2 border border-slate-300">{selectedComplaintDetail.servicePointName} ({selectedComplaintDetail.locationLabel || 'Meja Utama'})</td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold bg-slate-50 border border-slate-300">Identitas Pelapor</td>
                    <td className="p-2 border border-slate-300">
                      {selectedComplaintDetail.isAnonymous ? 'Anonim (Dirahasiakan)' : `${selectedComplaintDetail.reporterName} (Kontak: ${selectedComplaintDetail.reporterContact || '-'})`}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold bg-slate-50 border border-slate-300">Tingkat Urgensi</td>
                    <td className="p-2 font-bold uppercase border border-slate-300">
                      {selectedComplaintDetail.urgency || 'Normal'}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Uraian Keluhan */}
              <div>
                <h4 className="font-bold text-[11px] uppercase tracking-wider mb-1">
                  A. Uraian Aspirasi / Komplain Pasien:
                </h4>
                <div className="p-3 bg-slate-50 border border-slate-300 rounded leading-relaxed italic">
                  "{selectedComplaintDetail.description}"
                </div>
              </div>

              {/* Tindakan Korektif & Solusi */}
              <div>
                <h4 className="font-bold text-[11px] uppercase tracking-wider mb-1">
                  B. Hasil Investigasi &amp; Tindakan Penanganan Petugas:
                </h4>
                <div className="p-3 bg-slate-50 border border-slate-300 rounded leading-relaxed min-h-[60px]">
                  {selectedComplaintDetail.adminNotes || editingNotes || 'Telah dilakukan verifikasi internal dan koordinasi penyelesaian dengan penanggung jawab ruangan/unit pelayanan.'}
                </div>
              </div>

              {/* Status Akhir */}
              <div className="flex items-center justify-between p-2.5 bg-slate-100 rounded border border-slate-300 font-bold text-[11px]">
                <span>Status Penanganan: {editingStatus.toUpperCase()}</span>
                <span>
                  Waktu Verifikasi: {selectedComplaintDetail.resolvedAt ? new Date(selectedComplaintDetail.resolvedAt).toLocaleString('id-ID') : new Date().toLocaleString('id-ID')}
                </span>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 pt-4 text-center">
                <div>
                  <p className="text-[11px] text-slate-600">Petugas Penindaklanjut,</p>
                  <div className="h-14" />
                  <p className="font-bold underline text-[11px]">
                    {selectedComplaintDetail.handledByName || activeUser.fullName}
                  </p>
                  <p className="text-[10px] text-slate-500">Staf Layanan &amp; Pengaduan RSB</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-600">
                    Palu, {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}<br/>
                    Mengetahui, Penanggung Jawab Mutu,
                  </p>
                  <div className="h-10" />
                  <p className="font-bold underline text-[11px]">dr. Penanggung Jawab Klinik</p>
                  <p className="text-[10px] text-slate-500">Klinik Pratama Rumah Sehat BAZNAS Palu</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
