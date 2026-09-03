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
  Printer,
  X,
  Building2,
  Award,
  Clock,
} from 'lucide-react';
import { Complaint, Suggestion, SatisfactionRating } from '../../types';

export const ReportExportManager: React.FC = () => {
  const { complaints, suggestions, ratings, servicePoints, addToast, settings } = useApp();

  const [dateRange, setDateRange] = useState<'all' | '30days' | '7days'>('all');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  function filterByDate<T extends { createdAt: string }>(items: T[]): T[] {
    if (dateRange === 'all') return items;
    const now = new Date();
    const days = dateRange === '30days' ? 30 : 7;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    return items.filter((it) => new Date(it.createdAt) >= cutoff);
  }

  const filteredComplaints = filterByDate<Complaint>(complaints);
  const filteredSuggestions = filterByDate<Suggestion>(suggestions);
  const filteredRatings = filterByDate<SatisfactionRating>(ratings);

  const exportComplaintsCSV = () => {
    const list = filteredComplaints;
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
            Unduh data lengkap komplain, saran, dan rating kepuasan dalam format CSV atau cetak dokumen resmi rekapitulasi mutu.
          </p>
        </div>

        {/* Action Buttons & Date Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setDateRange('7days')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                dateRange === '7days'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setDateRange('30days')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                dateRange === '30days'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 Hari
            </button>
            <button
              onClick={() => setDateRange('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                dateRange === 'all'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cetak Dokumen Resmi</span>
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

      {/* Official Printable Evaluation & Quality Report Modal */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static">
          <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:rounded-none print:border-none">
            {/* Modal Controls (Hidden in Print) */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between no-print shrink-0">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-emerald-400" />
                <span className="text-sm font-bold">
                  Pratinjau Dokumen Rekapitulasi Mutu Resmi
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / Simpan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(false)}
                  className="p-2 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Content Paper Area */}
            <div className="p-4 sm:p-8 overflow-y-auto flex-1 bg-slate-100 print:bg-white print:p-0 print:overflow-visible">
              <div
                id="printable-document"
                className="bg-white p-6 sm:p-10 max-w-3xl mx-auto rounded-2xl border border-slate-200 shadow-xs print:border-none print:shadow-none print:p-0 print:max-w-none"
              >
                {/* 1. Official Kop Surat */}
                <div className="flex items-center gap-4 sm:gap-5 pb-5 border-b-4 border-double border-slate-900">
                  <div className="w-20 h-20 shrink-0 flex items-center justify-center p-1 border border-slate-200 rounded-xl bg-white">
                    <img
                      src="/images/logo_rsb.png"
                      alt="Logo BAZNAS"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h4 className="text-xs font-bold tracking-widest text-emerald-800 uppercase">
                      BADAN AMIL ZAKAT NASIONAL (BAZNAS)
                    </h4>
                    <h2 className="text-base sm:text-xl font-black text-slate-900 tracking-tight leading-tight uppercase mt-0.5">
                      {settings.businessName}
                    </h2>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                      Jl. WR. Supratman No. 13, Kel. Lere, Kec. Palu Barat, Kota Palu, Sulawesi Tengah 94221
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Telepon / WhatsApp: {settings.phoneContact} &bull; Email: {settings.notificationEmail || 'rumahsehatbaznaspalu@gmail.com'}
                    </p>
                  </div>
                </div>

                {/* 2. Document Title */}
                <div className="text-center my-6">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight uppercase underline underline-offset-4 decoration-slate-900">
                    LAPORAN REKAPITULASI PELAYANAN &amp; EVALUASI MUTU
                  </h3>
                  <p className="text-xs text-slate-600 font-semibold mt-1">
                    Periode Evaluasi:{' '}
                    {dateRange === '7days'
                      ? '7 Hari Terakhir'
                      : dateRange === '30days'
                      ? '30 Hari Terakhir'
                      : 'Seluruh Periode Operasional'}
                    {' '}&bull; Dicetak pada: {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
                  </p>
                </div>

                {/* 3. Key Performance Indicators Grid */}
                <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                  <div className="p-3 rounded-xl border border-slate-300 bg-slate-50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Total Komplain
                    </p>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      {filteredComplaints.length}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-bold mt-0.5">
                      {filteredComplaints.filter((c) => c.status === 'selesai').length} Selesai Teratasi
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-300 bg-slate-50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Masukan &amp; Saran
                    </p>
                    <p className="text-xl font-black text-slate-900 mt-1">
                      {filteredSuggestions.length}
                    </p>
                    <p className="text-[10px] text-indigo-700 font-bold mt-0.5">
                      Ide Konstruktif
                    </p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-300 bg-slate-50">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Indeks Kepuasan
                    </p>
                    <p className="text-xl font-black text-emerald-700 mt-1">
                      {filteredRatings.length > 0
                        ? (
                            filteredRatings.reduce((acc, r) => acc + r.averageScore, 0) /
                            filteredRatings.length
                          ).toFixed(1)
                        : '5.0'} / 5.0
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                      {filteredRatings.length} Responden
                    </p>
                  </div>
                </div>

                {/* 4. Service Points Summary Table */}
                <div className="mb-6">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                    Rincian Beban Pelayanan per Titik Layanan
                  </h4>
                  <table className="w-full text-xs text-left border-collapse border border-slate-300">
                    <thead>
                      <tr className="bg-slate-100 text-slate-800 font-bold">
                        <th className="p-2 border border-slate-300">No</th>
                        <th className="p-2 border border-slate-300">Titik / Poli Layanan</th>
                        <th className="p-2 border border-slate-300 text-center">Komplain Masuk</th>
                        <th className="p-2 border border-slate-300 text-center">Status Selesai</th>
                        <th className="p-2 border border-slate-300 text-center">Tingkat Penanganan</th>
                      </tr>
                    </thead>
                    <tbody>
                      {servicePoints.map((sp, idx) => {
                        const totalC = filteredComplaints.filter(
                          (c) => c.servicePointId === sp.id
                        ).length;
                        const doneC = filteredComplaints.filter(
                          (c) => c.servicePointId === sp.id && c.status === 'selesai'
                        ).length;
                        const pct = totalC > 0 ? Math.round((doneC / totalC) * 100) : 100;
                        return (
                          <tr key={sp.id} className="text-slate-700">
                            <td className="p-2 border border-slate-300 text-center">{idx + 1}</td>
                            <td className="p-2 border border-slate-300 font-semibold">{sp.name}</td>
                            <td className="p-2 border border-slate-300 text-center">{totalC}</td>
                            <td className="p-2 border border-slate-300 text-center">{doneC}</td>
                            <td className="p-2 border border-slate-300 text-center font-bold text-emerald-700">
                              {totalC > 0 ? `${pct}%` : 'Nir-Komplain'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* 5. Signature / Pengesahan Area */}
                <div className="pt-8 mt-6 border-t border-slate-300 grid grid-cols-2 text-xs text-slate-800">
                  <div>
                    <p className="text-slate-500">Dicatat oleh:</p>
                    <p className="font-bold mt-1">Petugas Pengawas Mutu &amp; Customer Care</p>
                    <div className="h-16"></div>
                    <p className="font-bold underline">( Tim Pengelola Klinik )</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500">
                      Palu, {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
                    </p>
                    <p className="font-bold mt-1">
                      Penanggung Jawab / Kepala Klinik Rumah Sehat BAZNAS Palu
                    </p>
                    <div className="h-16"></div>
                    <p className="font-bold underline">( Yusuf Darwis, S.Kep )</p>
                    <p className="text-[10px] text-slate-500">NIP. BAZNAS-PLU-2024</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
