import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Star,
  MessageSquare,
  TrendingUp,
  MapPin,
  Calendar,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

export const RatingManager: React.FC = () => {
  const { ratings, servicePoints } = useApp();

  const [locationFilter, setLocationFilter] = useState('semua');

  // Filter ratings by location
  const filteredRatings = ratings.filter((r) => {
    if (locationFilter !== 'semua' && r.locationId !== locationFilter) return false;
    return true;
  });

  // Calculate Overall Average
  const totalScore = filteredRatings.reduce((acc, r) => acc + r.averageScore, 0);
  const overallAverage =
    filteredRatings.length > 0 ? (totalScore / filteredRatings.length).toFixed(2) : '5.0';

  // Calculate star distribution
  const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  filteredRatings.forEach((r) => {
    const rounded = Math.min(5, Math.max(1, Math.round(r.averageScore))) as 1 | 2 | 3 | 4 | 5;
    starCounts[rounded] += 1;
  });

  // Breakdown per Service Point
  const ratingServicePoints = servicePoints.filter(
    (sp) => sp.category === 'rating' || sp.category === 'both'
  );

  const breakdownPerPoint = ratingServicePoints.map((sp) => {
    let sum = 0;
    let count = 0;
    filteredRatings.forEach((r) => {
      const match = r.items.find((it) => it.servicePointId === sp.id);
      if (match) {
        sum += match.score;
        count += 1;
      }
    });
    const avg = count > 0 ? (sum / count).toFixed(2) : '5.0';
    return {
      id: sp.id,
      name: sp.name,
      average: Number(avg),
      count,
    };
  });

  return (
    <div id="rating-manager-page" className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Analitik &amp; Hasil Rating Kepuasan Pelayanan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Evaluasi skor kepuasan pengunjung terhadap petugas meja pendaftaran, fasilitas, dan kecepatan alur.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Total Responden:</span>
          <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-900 border border-teal-200 text-xs font-bold">
            {filteredRatings.length} Penilaian
          </span>
        </div>
      </div>

      {/* Overview Analytics Card: Score summary + Star Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Overall Big Score */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Indeks Kepuasan Rata-Rata
            </span>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-5xl font-black text-slate-900">
                {overallAverage}
              </span>
              <span className="text-base text-slate-400 font-bold">/ 5.0</span>
            </div>

            <div className="flex items-center gap-1 mt-2 text-amber-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${
                    s <= Math.round(Number(overallAverage))
                      ? 'fill-current text-amber-400'
                      : 'text-slate-200'
                  }`}
                />
              ))}
              <span className="ml-2 text-xs font-bold text-slate-700">
                {Number(overallAverage) >= 4.5
                  ? 'Sangat Memuaskan'
                  : Number(overallAverage) >= 4.0
                  ? 'Puas / Baik'
                  : 'Perlu Evaluasi'}
              </span>
            </div>
          </div>

          {/* Star Distribution Progress bars */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
            {([5, 4, 3, 2, 1] as const).map((starVal) => {
              const count = starCounts[starVal];
              const pct =
                filteredRatings.length > 0
                  ? Math.round((count / filteredRatings.length) * 100)
                  : 0;
              return (
                <div key={starVal} className="flex items-center gap-2 text-xs">
                  <span className="w-10 font-bold text-slate-600 shrink-0">
                    {starVal} ★
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                  <span className="w-12 text-right text-slate-400 text-[11px] font-mono shrink-0">
                    {count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Breakdown per Service Point */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            Rata-rata Skor per Poin Layanan
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Skor dihitung dari akumulasi penilaian individual pengunjung untuk masing-masing kriteria.
          </p>

          <div className="space-y-4">
            {breakdownPerPoint.map((item) => {
              const pct = (item.average / 5) * 100;
              let badgeColor = 'text-teal-700 bg-teal-50 border-teal-200';
              let barColor = 'bg-teal-600';

              if (item.average < 3.5) {
                badgeColor = 'text-rose-700 bg-rose-50 border-rose-200';
                barColor = 'bg-rose-500';
              } else if (item.average < 4.0) {
                badgeColor = 'text-amber-700 bg-amber-50 border-amber-200';
                barColor = 'bg-amber-500';
              }

              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      {item.name}
                    </span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded-md border text-[11px] ${badgeColor}`}
                    >
                      {item.average} / 5.0
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Individual Review Submissions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <h3 className="text-sm font-bold text-slate-900 mb-4">
          Ulasan &amp; Penilaian Terbaru dari Pengunjung
        </h3>

        <div className="divide-y divide-slate-100">
          {filteredRatings.map((r) => (
            <div key={r.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-slate-900">
                    {r.reporterName || 'Anonim'}
                  </span>
                  <span className="text-[11px] text-slate-400">•</span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {r.locationLabel || 'Meja Utama'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= Math.round(r.averageScore)
                            ? 'fill-current text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {r.averageScore} / 5
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(r.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              </div>

              {/* Items Breakdown Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {r.items.map((it) => (
                  <span
                    key={it.servicePointId}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-[10px] text-slate-600"
                  >
                    <span>{it.servicePointName}:</span>
                    <strong className="text-slate-900">{it.score}★</strong>
                  </span>
                ))}
              </div>

              {r.overallComment && (
                <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 leading-relaxed italic">
                  "{r.overallComment}"
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
