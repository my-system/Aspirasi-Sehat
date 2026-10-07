import React, { useState, useEffect } from 'react';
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
  Loader2,
  Calendar,
  Building2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { Complaint, Suggestion } from '../../types';
import { getSupabase } from '../../lib/supabase';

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
  const [isSearchingCloud, setIsSearchingCloud] = useState(false);

  // Helper function to search both in-memory and in Supabase
  const executeSearch = async (ticketQuery: string) => {
    const query = ticketQuery.trim().toUpperCase();
    if (!query) return;

    setHasSearched(true);

    // 1. Check local complaints first
    const foundComplaint = complaints.find(
      (c) => c.ticketNumber.toUpperCase() === query
    );
    if (foundComplaint) {
      setSearchedItem({ type: 'komplain', data: foundComplaint });
      return;
    }

    // 2. Check local suggestions
    const foundSuggestion = suggestions.find(
      (s) => s.ticketNumber.toUpperCase() === query
    );
    if (foundSuggestion) {
      setSearchedItem({ type: 'masukan', data: foundSuggestion });
      return;
    }

    // 3. Fallback to live Supabase Cloud database query
    const supabase = getSupabase();
    if (supabase) {
      setIsSearchingCloud(true);
      try {
        // Query complaints table directly
        const { data: compData, error: compErr } = await supabase
          .from('complaints')
          .select('*')
          .eq('ticket_number', query)
          .maybeSingle();

        if (compData && !compErr) {
          const compItem: Complaint = {
            id: compData.id,
            ticketNumber: compData.ticket_number,
            servicePointId: compData.service_point_id,
            servicePointName: compData.service_point_name,
            description: compData.description,
            photoUrl: compData.photo_url || undefined,
            reporterName: compData.reporter_name || 'Anonim',
            reporterContact: compData.reporter_contact || undefined,
            isAnonymous: compData.is_anonymous,
            locationId: compData.location_id || undefined,
            locationLabel: compData.location_label || undefined,
            status: compData.status || 'baru',
            urgency: compData.urgency || 'normal',
            adminNotes: compData.admin_notes || undefined,
            handledBy: compData.handled_by || undefined,
            handledByName: compData.handled_by_name || undefined,
            createdAt: compData.created_at,
            resolvedAt: compData.resolved_at || undefined,
          };
          setSearchedItem({ type: 'komplain', data: compItem });
          return;
        }

        // Query suggestions table
        const { data: sugData, error: sugErr } = await supabase
          .from('suggestions')
          .select('*')
          .eq('ticket_number', query)
          .maybeSingle();

        if (sugData && !sugErr) {
          const sugItem: Suggestion = {
            id: sugData.id,
            ticketNumber: sugData.ticket_number,
            message: sugData.message,
            reporterName: sugData.reporter_name || 'Anonim',
            reporterContact: sugData.reporter_contact || undefined,
            isAnonymous: sugData.is_anonymous,
            locationId: sugData.location_id || undefined,
            locationLabel: sugData.location_label || undefined,
            status: sugData.status || 'baru',
            adminNotes: sugData.admin_notes || undefined,
            createdAt: sugData.created_at,
          };
          setSearchedItem({ type: 'masukan', data: sugItem });
          return;
        }
      } catch (err) {
        console.warn('Live tracking search fallback failed:', err);
      } finally {
        setIsSearchingCloud(false);
      }
    }

    setSearchedItem(null);
  };

  // Auto search if trackingTicket is set (e.g. from WhatsApp link ?track=TKT-... or from thank-you view)
  useEffect(() => {
    if (isTrackingOpen && trackingTicket) {
      setSearchCode(trackingTicket);
      executeSearch(trackingTicket);
    }
  }, [isTrackingOpen, trackingTicket, complaints, suggestions]);

  if (!isTrackingOpen) return null;

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    executeSearch(searchCode);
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

  // Helper for Stepper progress
  const getProgressStep = (status: string): number => {
    switch (status) {
      case 'baru':
        return 1;
      case 'diproses':
        return 2;
      case 'selesai':
      case 'ditindaklanjuti':
        return 3;
      case 'ditolak':
        return -1;
      default:
        return 1;
    }
  };

  const currentStep = searchedItem ? getProgressStep(searchedItem.data.status) : 1;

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
                Pantau proses tindak lanjut komplain atau masukan secara transparan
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
                placeholder="Contoh: KMP-20261007-123..."
                className="w-full text-sm uppercase pl-9 pr-3 py-2.5 sm:py-2 rounded-xl border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-hidden font-mono"
              />
            </div>
            <button
              type="submit"
              id="btn-search-ticket-submit"
              disabled={isSearchingCloud}
              className="px-5 py-2.5 sm:py-2 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-bold transition shrink-0 active:scale-95 flex items-center gap-1.5 disabled:opacity-60"
            >
              {isSearchingCloud ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mencari...</span>
                </>
              ) : (
                <span>Lacak</span>
              )}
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
                    executeSearch(c.ticketNumber);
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
              {/* Header result */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {searchedItem.type === 'komplain' ? 'Tiket Komplain Layanan' : 'Tiket Masukan & Saran'}
                  </span>
                  <h4 className="font-mono text-base sm:text-lg font-black text-slate-900 tracking-wider">
                    {searchedItem.data.ticketNumber}
                  </h4>
                </div>
                {getStatusBadge(searchedItem.data.status)}
              </div>

              {/* 3-Step Visual Progress Stepper */}
              {currentStep !== -1 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                    Progres Penanganan
                  </span>
                  <div className="relative flex items-center justify-between">
                    {/* Connecting line */}
                    <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-slate-200 -z-0">
                      <div
                        className="h-full bg-teal-500 transition-all duration-500"
                        style={{
                          width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%',
                        }}
                      />
                    </div>

                    {/* Step 1 */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                          currentStep >= 1
                            ? 'bg-teal-600 text-white ring-4 ring-teal-50'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        ✓
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">Diterima</span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                          currentStep >= 2
                            ? 'bg-blue-600 text-white ring-4 ring-blue-50'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {currentStep >= 2 ? '✓' : '2'}
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">Ditinjau</span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex flex-col items-center gap-1 z-10">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                          currentStep >= 3
                            ? 'bg-emerald-600 text-white ring-4 ring-emerald-50'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {currentStep >= 3 ? '✓' : '3'}
                      </div>
                      <span className="text-[10px] font-bold text-slate-700">Selesai</span>
                    </div>
                  </div>
                </div>
              )}

              {searchedItem.type === 'komplain' && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Kategori:</span>
                    <span className="text-slate-900 font-bold">{searchedItem.data.servicePointName}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Lokasi Meja:</span>
                    <span className="text-slate-800">{searchedItem.data.locationLabel || 'Meja Utama'}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-500 text-[11px]">
                    <span className="font-semibold">Waktu Masuk:</span>
                    <span className="text-slate-800">
                      {new Date(searchedItem.data.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                  {searchedItem.data.resolvedAt && (
                    <div className="flex items-center justify-between text-emerald-700 text-[11px] font-bold pt-1 border-t border-slate-200/60">
                      <span>Waktu Penyelesaian:</span>
                      <span>{new Date(searchedItem.data.resolvedAt).toLocaleString('id-ID')}</span>
                    </div>
                  )}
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
                    Tindak Lanjut &amp; Solusi dari Petugas RSB Palu
                  </span>
                </div>
                {searchedItem.data.adminNotes ? (
                  <p className="text-xs text-teal-900 leading-relaxed font-medium bg-white/70 p-2.5 rounded-lg border border-teal-100">
                    {searchedItem.data.adminNotes}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Laporan ini telah masuk ke sistem antrean pelayanan pengawas dan segera ditindaklanjuti.
                  </p>
                )}
                {searchedItem.data.handledByName && (
                  <p className="text-[10px] text-teal-800 mt-2 font-bold flex items-center gap-1">
                    <span>Petugas Penanggung Jawab:</span>
                    <span className="underline">{searchedItem.data.handledByName}</span>
                  </p>
                )}
              </div>
            </div>
          ) : hasSearched ? (
            <div className="py-8 text-center">
              <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800">
                Tiket tidak ditemukan
              </p>
              <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto">
                Pastikan nomor tiket sudah lengkap (contoh: <code>KMP-20261007-123</code>). Jika baru saja dikirim, mohon tunggu beberapa detik.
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
        <div className="p-3.5 sm:p-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Klinik Pratama RSB Palu</span>
          </div>
          <button
            type="button"
            onClick={() => setIsTrackingOpen(false)}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-800 text-xs font-semibold transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
