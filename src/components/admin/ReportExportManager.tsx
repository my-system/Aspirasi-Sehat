import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { Complaint, Suggestion, SatisfactionRating } from '../../types';

export const ReportExportManager: React.FC = () => {
  const { complaints, suggestions, ratings, addToast, settings } = useApp();

  const [dateRange, setDateRange] = useState<'all' | '30days' | '7days'>('all');

  function filterByDate<T extends { createdAt: string }>(items: T[]): T[] {
    if (dateRange === 'all') return items;
    const now = new Date();
    const days = dateRange === '30days' ? 30 : 7;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return items.filter((it) => new Date(it.createdAt) >= cutoff);
  }

  const exportComplaintsCSV = () => {
    const list = filterByDate<Complaint>(complaints);
    if (list.length === 0) {
      addToast({
        type: 'warning',
        title: 'Tidak Ada Data',
        message: 'Tidak ada data komplain pada rentang waktu ini.',
      });
      return;
    }

    const headers = [
      'Nomor Tiket',
      'Tanggal Lapor',
      'Kategori Layanan',
      'Lokasi Meja',
      'Status',
      'Urgensi',
      'Pelapor',
      'Kontak',
      'Isi Komplain',
      'Catatan Tindak Lanjut',
      'Petugas Penangan',
      'Tanggal Selesai',
    ];

    const rows = list.map((c) => [
      `"${c.ticketNumber}"`,
      `"${new Date(c.createdAt).toLocaleString('id-ID')}"`,
      `"${c.servicePointName.replace(/"/g, '""')}"`,
      `"${(c.locationLabel || '').replace(/"/g, '""')}"`,
      `"${c.status}"`,
      `"${c.urgency || 'normal'}"`,
      `"${(c.reporterName || 'Anonim').replace(/"/g, '""')}"`,
      `"${c.reporterContact || '-'}"`,
      `"${c.description.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(c.adminNotes || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${c.handledByName || '-'}"`,
      `"${c.resolvedAt ? new Date(c.resolvedAt).toLocaleString('id-ID') : '-'}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Komplain_${dateRange}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Ekspor Berhasil',
      message: `${list.length} data komplain berhasil diunduh format CSV.`,
    });
  };

  const exportSuggestionsCSV = () => {
    const list = filterByDate<Suggestion>(suggestions);
    if (list.length === 0) {
      addToast({
        type: 'warning',
        title: 'Tidak Ada Data',
        message: 'Tidak ada data masukan pada rentang waktu ini.',
      });
      return;
    }

    const headers = [
      'Nomor Tiket',
      'Tanggal',
      'Lokasi Meja',
      'Status',
      'Pelapor',
      'Kontak',
      'Isi Masukan / Saran',
      'Catatan Evaluasi Admin',
    ];

    const rows = list.map((s) => [
      `"${s.ticketNumber}"`,
      `"${new Date(s.createdAt).toLocaleString('id-ID')}"`,
      `"${(s.locationLabel || '').replace(/"/g, '""')}"`,
      `"${s.status}"`,
      `"${(s.reporterName || 'Anonim').replace(/"/g, '""')}"`,
      `"${s.reporterContact || '-'}"`,
      `"${s.message.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(s.adminNotes || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Masukan_${dateRange}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Ekspor Berhasil',
      message: `${list.length} data masukan berhasil diunduh format CSV.`,
    });
  };

  const exportRatingsCSV = () => {
    const list = filterByDate<SatisfactionRating>(ratings);
    if (list.length === 0) {
      addToast({
        type: 'warning',
        title: 'Tidak Ada Data',
        message: 'Tidak ada data rating pada rentang waktu ini.',
      });
      return;
    }

    const headers = [
      'Nomor Tiket',
      'Tanggal',
      'Lokasi Meja',
      'Rata-rata Skor (1-5)',
      'Pelapor',
      'Ulasan Tambahan',
      'Rincian Penilaian Item',
    ];

    const rows = list.map((r) => [
      `"${r.ticketNumber}"`,
      `"${new Date(r.createdAt).toLocaleString('id-ID')}"`,
      `"${(r.locationLabel || '').replace(/"/g, '""')}"`,
      `"${r.averageScore}"`,
      `"${(r.reporterName || 'Anonim').replace(/"/g, '""')}"`,
      `"${(r.overallComment || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${r.items.map((i) => `${i.servicePointName}: ${i.score}*`).join('; ')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Rating_${dateRange}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Ekspor Berhasil',
      message: `${list.length} data rating berhasil diunduh format CSV.`,
    });
  };

  return (
    <div id="report-export-manager-page" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Laporan &amp; Ekspor Data Pengunjung
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Unduh data lengkap komplain, saran, dan rating kepuasan dalam format CSV yang kompatibel dengan Microsoft Excel dan Google Sheets.
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-center">
          <button
            onClick={() => setDateRange('7days')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              dateRange === '7days'
                ? 'bg-white text-indigo-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            7 Hari Terakhir
          </button>
          <button
            onClick={() => setDateRange('30days')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              dateRange === '30days'
                ? 'bg-white text-indigo-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            30 Hari Terakhir
          </button>
          <button
            onClick={() => setDateRange('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              dateRange === 'all'
                ? 'bg-white text-indigo-700 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Data
          </button>
        </div>
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Complaints */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Data Komplain Pelayanan
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Daftar seluruh tiket komplain, status penanganan, catatan investigasi, dan petugas penanggung jawab.
            </p>
            <div className="mt-4 text-xs font-semibold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 inline-block">
              {filterByDate(complaints).length} Rekor Data
            </div>
          </div>

          <button
            onClick={exportComplaintsCSV}
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV Komplain</span>
          </button>
        </div>

        {/* Card 2: Suggestions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Data Masukan &amp; Ide Saran
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Daftar seluruh masukan pengunjung untuk bahan evaluasi rapat mutu dan rencana perbaikan fasilitas.
            </p>
            <div className="mt-4 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 inline-block">
              {filterByDate(suggestions).length} Rekor Data
            </div>
          </div>

          <button
            onClick={exportSuggestionsCSV}
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV Masukan</span>
          </button>
        </div>

        {/* Card 3: Ratings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Data Rating Kepuasan
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Rincian skor per poin layanan, ulasan kualitatif, serta rata-rata penilaian per sesi kunjungan.
            </p>
            <div className="mt-4 text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200 inline-block">
              {filterByDate(ratings).length} Rekor Data
            </div>
          </div>

          <button
            onClick={exportRatingsCSV}
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV Rating</span>
          </button>
        </div>
      </div>
    </div>
  );
};
