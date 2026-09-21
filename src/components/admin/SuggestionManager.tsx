import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lightbulb,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  X,
  Phone,
  MessageSquare,
} from 'lucide-react';
import { Suggestion, SuggestionStatus } from '../../types';

export const SuggestionManager: React.FC = () => {
  const { suggestions, updateSuggestion } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSuggestion, setSelectedSuggestion] = useState<Suggestion | null>(null);

  const [editingStatus, setEditingStatus] = useState<SuggestionStatus>('baru');
  const [editingNotes, setEditingNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const openModal = (sug: Suggestion) => {
    setSelectedSuggestion(sug);
    setEditingStatus(sug.status);
    setEditingNotes(sug.adminNotes || '');
  };

  const closeModal = () => {
    setSelectedSuggestion(null);
  };

  const handleSave = async () => {
    if (!selectedSuggestion) return;
    setIsSaving(true);
    try {
      await updateSuggestion(selectedSuggestion.id, {
        status: editingStatus,
        adminNotes: editingNotes.trim() || undefined,
      });
      setSelectedSuggestion({
        ...selectedSuggestion,
        status: editingStatus,
        adminNotes: editingNotes.trim() || undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredSuggestions = suggestions.filter((s) => {
    if (statusFilter !== 'semua' && s.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTicket = s.ticketNumber.toLowerCase().includes(q);
      const matchMsg = s.message.toLowerCase().includes(q);
      const matchReporter = (s.reporterName || '').toLowerCase().includes(q);
      return matchTicket || matchMsg || matchReporter;
    }
    return true;
  });

  const getStatusBadge = (status: SuggestionStatus) => {
    switch (status) {
      case 'baru':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Baru</span>
          </span>
        );
      case 'dibaca':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
            <CheckCircle2 className="w-3 h-3 text-blue-600" />
            <span>Telah Dibaca</span>
          </span>
        );
      case 'ditindaklanjuti':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Ditindaklanjuti</span>
          </span>
        );
    }
  };

  return (
    <div id="suggestion-manager-page" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Manajemen Masukan &amp; Ide Saran
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar gagasan perbaikan dan ide inovasi yang disampaikan langsung oleh pengunjung meja pendaftaran.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold">
          {suggestions.length} Total Saran Masuk
        </span>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'semua', label: 'Semua Status' },
            { id: 'baru', label: 'Baru (Belum Dibaca)' },
            { id: 'dibaca', label: 'Telah Dibaca' },
            { id: 'ditindaklanjuti', label: 'Ditindaklanjuti' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white font-bold'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kata kunci dalam saran atau nama pengirim..."
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-amber-600 outline-hidden transition"
          />
        </div>
      </div>

      {/* Suggestion Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredSuggestions.length === 0 ? (
          <div className="col-span-full py-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
            <Lightbulb className="w-10 h-10 mx-auto mb-2 opacity-30 text-amber-500" />
            <p className="text-sm font-semibold text-slate-700">
              Belum ada saran yang sesuai dengan filter
            </p>
          </div>
        ) : (
          filteredSuggestions.map((s) => (
            <div
              key={s.id}
              id={`suggestion-card-${s.id}`}
              onClick={() => openModal(s)}
              className="bg-white rounded-2xl border border-slate-200 hover:border-amber-400 p-5 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-slate-700">
                    {s.ticketNumber}
                  </span>
                  {getStatusBadge(s.status)}
                </div>

                <p className="text-xs text-slate-800 leading-relaxed line-clamp-3">
                  "{s.message}"
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-800">
                    {s.reporterName || 'Anonim'}
                  </span>
                  <span>•</span>
                  <span>{s.locationLabel || 'Meja Utama'}</span>
                </div>
                <span>
                  {new Date(s.createdAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Suggestion Detail Modal */}
      {selectedSuggestion && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 bg-amber-50/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Detail Masukan Pengunjung
                  </h3>
                  <p className="font-mono text-xs text-slate-500">
                    {selectedSuggestion.ticketNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Uraian Masukan / Ide
                </label>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 leading-relaxed font-normal">
                  "{selectedSuggestion.message}"
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Pelapor</span>
                  <p className="font-semibold text-slate-800">{selectedSuggestion.reporterName || 'Anonim'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Kontak</span>
                  <p className="font-semibold text-slate-800">{selectedSuggestion.reporterContact || '-'}</p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Status Masukan
                  </label>
                  <select
                    value={editingStatus}
                    onChange={(e) => setEditingStatus(e.target.value as SuggestionStatus)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:border-amber-600 outline-hidden"
                  >
                    <option value="baru">Baru</option>
                    <option value="dibaca">Telah Dibaca Manajemen</option>
                    <option value="ditindaklanjuti">Ditindaklanjuti / Disetujui</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Catatan Internal Admin / Evaluasi
                  </label>
                  <textarea
                    rows={3}
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    placeholder="Catatan rapat atau rencana realisasi ide ini..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:border-amber-600 outline-hidden"
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Tutup
              </button>
              <button
                disabled={isSaving}
                onClick={handleSave}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold transition flex items-center gap-1.5"
              >
                {isSaving && (
                  <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                )}
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Status'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
