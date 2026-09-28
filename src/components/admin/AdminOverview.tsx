import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertCircle,
  Lightbulb,
  Star,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Layers,
  QrCode,
  ChevronRight,
} from 'lucide-react';
import { Complaint } from '../../types';

export const AdminOverview: React.FC = () => {
  const {
    complaints,
    suggestions,
    ratings,
    servicePoints,
    setAdminTab,
    setSelectedComplaintDetail,
  } = useApp();

  const totalComplaints = complaints.length;
  const newComplaints = complaints.filter((c) => c.status === 'baru');
  const inProgressComplaints = complaints.filter((c) => c.status === 'diproses');
  const resolvedComplaints = complaints.filter((c) => c.status === 'selesai');

  const newSuggestions = suggestions.filter((s) => s.status === 'baru');

  // Overall average rating
  const overallAvgRating =
    ratings.length > 0
      ? (
          ratings.reduce((acc, r) => acc + r.averageScore, 0) / ratings.length
        ).toFixed(1)
      : '5.0';

  // Calculate rating breakdown per service point
  const ratingServicePoints = servicePoints.filter(
    (sp) => sp.category === 'rating' || sp.category === 'both'
  );

  const pointBreakdowns = ratingServicePoints.map((sp) => {
    let totalScore = 0;
    let count = 0;

    ratings.forEach((r) => {
      const match = r.items.find((it) => it.servicePointId === sp.id);
      if (match) {
        totalScore += match.score;
        count += 1;
      }
    });

    const avg = count > 0 ? (totalScore / count).toFixed(1) : '5.0';
    return {
      id: sp.id,
      name: sp.name,
      avg: Number(avg),
      count,
    };
  });

  const overdueComplaints = complaints.filter(
    (c) => c.status === 'baru' && Date.now() - new Date(c.createdAt).getTime() >= 24 * 60 * 60 * 1000
  );

  return (
    <div id="admin-overview-panel" className="space-y-6">
      {/* SLA Alert Banner if any complaint is > 24 hours without response */}
      {overdueComplaints.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in duration-300">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-900 flex items-center gap-1.5">
                <span>Peringatan SLA: Terdapat {overdueComplaints.length} Komplain Tertunda (&gt;24 Jam)</span>
              </h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Ada komplain pasien yang belum ditanggapi lebih dari 24 jam. Mohon segera periksa dan tugaskan staf untuk menindaklanjuti.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminTab('komplain')}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition shrink-0 inline-flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Buka &amp; Tangani Sekarang</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 Core Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Komplain Belum Ditindaklanjuti */}
        <div
          id="stat-new-complaints"
          onClick={() => setAdminTab('komplain')}
          className="bg-white rounded-2xl border border-rose-200 p-5 shadow-xs hover:border-rose-400 cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Komplain Baru
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-rose-700">
              {newComplaints.length}
            </div>
            <p className="text-xs text-rose-600 font-medium mt-0.5">
              Butuh perhatian segera
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Total Komplain: {totalComplaints}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Stat 2: Rata-Rata Kepuasan */}
        <div
          id="stat-satisfaction-rating"
          onClick={() => setAdminTab('rating')}
          className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs hover:border-amber-400 cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Rata-rata Rating
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black text-amber-600">
                {overallAvgRating}
              </span>
              <span className="text-xs text-slate-400 font-bold">/ 5.0</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Dari {ratings.length} penilaian pengunjung
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Target mutu: &gt; 4.2</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Stat 3: Masukan Baru */}
        <div
          id="stat-new-suggestions"
          onClick={() => setAdminTab('masukan')}
          className="bg-white rounded-2xl border border-blue-200 p-5 shadow-xs hover:border-blue-400 cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Masukan Baru
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <Lightbulb className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-blue-700">
              {newSuggestions.length}
            </div>
            <p className="text-xs text-blue-600 font-medium mt-0.5">
              Ide &amp; saran belum dibaca
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Total Saran: {suggestions.length}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Stat 4: Komplain Teratasi */}
        <div
          id="stat-resolved-rate"
          onClick={() => setAdminTab('komplain')}
          className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-xs hover:border-emerald-400 cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Terselesaikan
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-black text-emerald-700">
              {resolvedComplaints.length}
            </div>
            <p className="text-xs text-emerald-600 font-medium mt-0.5">
              {inProgressComplaints.length} sedang diproses
            </p>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Resolusi: {totalComplaints > 0 ? Math.round((resolvedComplaints.length / totalComplaints) * 100) : 100}%</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Two Column Layout: Urgent Complaints & Rating Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Urgent Complaints (8 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Komplain Menunggu Tindak Lanjut ({newComplaints.length})
                </h3>
              </div>
              <button
                id="see-all-complaints-btn"
                onClick={() => setAdminTab('komplain')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {newComplaints.length === 0 ? (
              <div className="py-12 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">
                  Semua Komplain Telah Ditindaklanjuti!
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Tidak ada tiket komplain baru yang menggantung saat ini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {newComplaints.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    id={`urgent-item-${c.id}`}
                    onClick={() => {
                      setSelectedComplaintDetail(c);
                      setAdminTab('komplain');
                    }}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-rose-300 bg-rose-50/20 hover:bg-rose-50/40 transition cursor-pointer flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {c.ticketNumber}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                          {c.servicePointName}
                        </span>
                        {c.urgency === 'kritis' && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white animate-pulse">
                            Kritis
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                        <span>Pelapor: {c.reporterName || 'Anonim'}</span>
                        <span>•</span>
                        <span>{c.locationLabel || 'Meja Utama'}</span>
                        <span>•</span>
                        <span>
                          {new Date(c.createdAt).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 text-xs font-semibold shadow-2xs shrink-0"
                    >
                      Buka
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              {inProgressComplaints.length} komplain lainnya saat ini sedang ditangani staf.
            </span>
          </div>
        </div>

        {/* Right: Breakdown Rating per Poin Layanan (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">
                  Kepuasan per Poin Layanan
                </h3>
              </div>
              <button
                id="see-all-ratings-btn"
                onClick={() => setAdminTab('rating')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Detail
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Indikator titik kuat dan titik lemah layanan berdasarkan penilaian pengunjung:
            </p>

            <div className="space-y-3.5">
              {pointBreakdowns.map((pb) => {
                const percentage = (pb.avg / 5) * 100;
                let barColor = 'bg-teal-600';
                if (pb.avg < 3.5) barColor = 'bg-rose-500';
                else if (pb.avg < 4.0) barColor = 'bg-amber-500';

                return (
                  <div key={pb.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 truncate max-w-[200px]">
                        {pb.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-bold text-slate-900">{pb.avg}</span>
                        <span className="text-[10px] text-slate-400">/ 5</span>
                      </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
            <span>Kelola poin penilaian di menu konfigurasi</span>
            <button
              onClick={() => setAdminTab('poin-layanan')}
              className="text-indigo-600 hover:underline font-bold"
            >
              Atur Poin
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white">
            Kelola Titik Meja &amp; Standee QR Code
          </h4>
          <p className="text-xs text-slate-300 mt-0.5">
            Cetak QR code meja pendaftaran baru atau sesuaikan kategori layanan yang dapat dipilih pengunjung.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <button
            onClick={() => setAdminTab('qr-generator')}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
          >
            <QrCode className="w-3.5 h-3.5 text-indigo-600" />
            <span>Generator QR Meja</span>
          </button>
          <button
            onClick={() => setAdminTab('poin-layanan')}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Atur Poin Layanan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
