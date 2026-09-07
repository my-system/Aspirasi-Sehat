import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  MapPin,
  UserCheck,
  FileText,
} from 'lucide-react';
import { Complaint } from '../../types';

export const TicketTrackerModal: React.FC = () => {
  const {
    isTrackingOpen,
    setIsTrackingOpen,
    complaints,
    suggestions,
    trackingTicket,
    setTrackingTicket,
  } = useApp();

  const [searchCode, setSearchCode] = useState(trackingTicket || '');
  const [searchedItem, setSearchedItem] = useState<{
    type: 'komplain' | 'masukan';
    data: any;
  } | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Auto search if trackingTicket is set (e.g. from WhatsApp link ?track=TKT-...)
  React.useEffect(() => {
    if (isTrackingOpen && trackingTicket) {
      setSearchCode(trackingTicket);
      const query = trackingTicket.trim().toUpperCase();
      setHasSearched(true);
      const foundComplaint = complaints.find(
        (c) => c.ticketNumber.toUpperCase() === query
      );
      if (foundComplaint) {
        setSearchedItem({ type: 'komplain', data: foundComplaint });
        return;
      }
      const foundSuggestion = suggestions.find(
        (s) => s.ticketNumber.toUpperCase() === query
      );
      if (foundSuggestion) {
        setSearchedItem({ type: 'masukan', data: foundSuggestion });
        return;
      }
      setSearchedItem(null);
    }
  }, [isTrackingOpen, trackingTicket, complaints, suggestions]);

  if (!isTrackingOpen) return null;

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchCode.trim().toUpperCase();
    if (!query) return;

    setHasSearched(true);
    const foundComplaint = complaints.find(
      (c) => c.ticketNumber.toUpperCase() === query
    );
    if (foundComplaint) {
      setSearchedItem({ type: 'komplain', data: foundComplaint });
      return;
    }

    const foundSuggestion = suggestions.find(
      (s) => s.ticketNumber.toUpperCase() === query
    );
    if (foundSuggestion) {
      setSearchedItem({ type: 'masukan', data: foundSuggestion });
      return;
    }

    setSearchedItem(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'baru':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Menunggu Tinjauan</span>
          </span>
        );
      case 'diproses':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            <span>Sedang Ditindaklanjuti</span>
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Selesai / Teratasi</span>
          </span>
        );
      case 'ditolak':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-900 border border-rose-300">
            <XCircle className="w-3.5 h-3.5" />
            <span>Tidak Dapat Ditindaklanjuti</span>
          </span>
        );
      case 'dibaca':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Telah Dibaca Manajemen</span>
          </span>
        );
      case 'ditindaklanjuti':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Masuk Rencana Perbaikan</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id="tracking-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        id="tracking-modal-content"
        className="bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200 flex flex-col max-h-[90vh] sm:max-h-[85vh]"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Lacak Status Tiket
              </h3>
              <p className="text-[11px] text-slate-500">
                Pantau proses tindak lanjut komplain atau masukan
              </p>
            </div>
          </div>
          <button
            id="close-tracking-modal"
            onClick={() => setIsTrackingOpen(false)}
            className="p-2 sm:p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 active:bg-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Search Input */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-white">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                id="ticket-search-input"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Masukkan nomor tiket..."
                className="w-full text-sm uppercase pl-9 pr-3 py-2.5 sm:py-2 rounded-xl border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-hidden font-mono"
              />
            </div>
            <button
              type="submit"
              id="btn-search-ticket-submit"
              className="px-5 py-2.5 sm:py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-bold transition shrink-0 active:scale-95"
            >
              Cari
            </button>
          </form>

          {/* Quick chips to test */}
          {complaints.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 font-semibold">Contoh:</span>
              {complaints.slice(0, 3).map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => {
                    setSearchCode(c.ticketNumber);
                    setSearchedItem({ type: 'komplain', data: c });
                    setHasSearched(true);
                  }}
                  className="px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-mono bg-slate-100 hover:bg-teal-50 active:bg-teal-100 hover:text-teal-700 text-slate-600 border border-slate-200 transition"
                >
                  {c.ticketNumber}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Results Display */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {searchedItem ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {searchedItem.type === 'komplain' ? 'Tiket Komplain' : 'Tiket Masukan'}
                  </span>
                  <h4 className="font-mono text-sm sm:text-base font-black text-slate-900">
                    {searchedItem.data.ticketNumber}
                  </h4>
                </div>
                {getStatusBadge(searchedItem.data.status)}
              </div>

              {searchedItem.type === 'komplain' && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Kategori:</span>
                    <span className="text-slate-900 font-bold">{searchedItem.data.servicePointName}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Lokasi:</span>
                    <span className="text-slate-800">{searchedItem.data.locationLabel || 'Meja Utama'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Waktu Lapor:</span>
                    <span className="text-slate-800">
                      {new Date(searchedItem.data.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Uraian Laporan:
                </span>
                <p className="mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed">
                  {searchedItem.data.description || searchedItem.data.message}
                </p>
              </div>

              {/* Admin Notes / Follow Up Info */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-teal-50/70 border border-teal-200">
                <div className="flex items-center gap-2 mb-1.5">
                  <UserCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="text-xs font-bold text-teal-950">
                    Tindak Lanjut &amp; Catatan Petugas
                  </span>
                </div>
                {searchedItem.data.adminNotes ? (
                  <p className="text-xs text-teal-900 leading-relaxed font-medium">
                    {searchedItem.data.adminNotes}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Laporan ini telah masuk ke antrean investigasi pengawas dan akan segera diperbarui.
                  </p>
                )}
                {searchedItem.data.handledByName && (
                  <p className="text-[10px] text-teal-700 mt-2 font-semibold">
                    Ditangani oleh: {searchedItem.data.handledByName}
                  </p>
                )}
              </div>
            </div>
          ) : hasSearched ? (
            <div className="py-8 text-center">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">
                Tiket tidak ditemukan
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pastikan format nomor tiket sudah benar (contoh: KMP-20260902-001)
              </p>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">
                Ketikkan nomor tiket Anda pada kolom di atas untuk mengecek progres
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-100 bg-slate-50/60 flex justify-end">
          <button
            type="button"
            onClick={() => setIsTrackingOpen(false)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-800 text-xs font-semibold transition text-center"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
