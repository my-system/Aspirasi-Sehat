import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Star,
  ArrowLeft,
  Send,
  MapPin,
  Shield,
  User,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { RatingItem } from '../../types';
import { playStarFeedback } from '../../lib/interactionUtils';

export const RatingForm: React.FC = () => {
  const {
    servicePoints,
    activeLocation,
    submitRating,
    setPublicPage,
  } = useApp();

  const ratingPoints = servicePoints.filter(
    (sp) => sp.isActive && (sp.category === 'rating' || sp.category === 'both')
  );

  // Initialize rating state with default 4 or 5 stars for easy rating
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    ratingPoints.forEach((sp) => {
      init[sp.id] = 5;
    });
    return init;
  });

  const [hoverScores, setHoverScores] = useState<Record<string, number>>({});
  const [overallComment, setOverallComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [reporterName, setReporterName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const setPointScore = (pointId: string, score: number) => {
    // Play subtle pleasant sound and haptic vibration feedback
    playStarFeedback(score);
    setScores((prev) => ({ ...prev, [pointId]: score }));
  };

  const setHoverScore = (pointId: string, score: number) => {
    setHoverScores((prev) => ({ ...prev, [pointId]: score }));
  };

  const getScoreLabel = (score: number) => {
    switch (score) {
      case 1:
        return { text: 'Sangat Buruk', color: 'text-rose-600 bg-rose-50 border-rose-200' };
      case 2:
        return { text: 'Kurang Puas', color: 'text-orange-600 bg-orange-50 border-orange-200' };
      case 3:
        return { text: 'Cukup', color: 'text-amber-600 bg-amber-50 border-amber-200' };
      case 4:
        return { text: 'Puas / Bagus', color: 'text-teal-600 bg-teal-50 border-teal-200' };
      case 5:
        return { text: 'Sangat Puas', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      default:
        return { text: '', color: '' };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (ratingPoints.length === 0) {
      setErrorMsg('Belum ada poin layanan aktif untuk dinilai.');
      return;
    }

    const items: RatingItem[] = ratingPoints.map((sp) => ({
      servicePointId: sp.id,
      servicePointName: sp.name,
      score: scores[sp.id] || 5,
    }));

    setIsSubmitting(true);
    try {
      await submitRating({
        items,
        overallComment: overallComment.trim() || undefined,
        reporterName: isAnonymous ? undefined : reporterName.trim(),
        isAnonymous,
      });
    } catch (err) {
      setErrorMsg('Gagal mengirim penilaian. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate current real-time average
  const currentTotal = ratingPoints.reduce((acc, sp) => acc + (scores[sp.id] || 5), 0);
  const currentAverage = ratingPoints.length > 0 ? (currentTotal / ratingPoints.length).toFixed(1) : '5.0';

  return (
    <div id="rating-form-wrapper" className="max-w-2xl mx-auto">
      <button
        id="btn-back-to-landing-from-rating"
        onClick={() => setPublicPage('landing')}
        className="inline-flex items-center gap-2 py-1.5 px-2.5 -ml-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 active:bg-slate-100 mb-3 sm:mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Pilihan Menu</span>
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-teal-50 border-b border-teal-100 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Rating Kepuasan Pelayanan
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                  Sentuh bintang 1 hingga 5 untuk menilai aspek pelayanan.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center px-3 sm:px-4 py-1.5 sm:py-2 bg-white rounded-xl border border-teal-200 shadow-2xs shrink-0">
              <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold uppercase">Rata-rata</span>
              <div className="flex items-center gap-0.5 sm:gap-1">
                <span className="text-base sm:text-lg font-extrabold text-teal-700">{currentAverage}</span>
                <span className="text-[10px] sm:text-xs text-slate-400">/5</span>
              </div>
            </div>
          </div>

          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2 text-xs text-teal-800 bg-white/75 px-3 py-1.5 rounded-lg border border-teal-200">
            <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
            <span className="font-semibold">Lokasi Meja:</span>
            <span className="truncate max-w-[200px] sm:max-w-none">
              {activeLocation ? activeLocation.label : 'Meja Pendaftaran Utama'}
            </span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* List of Rating Items */}
          <div className="space-y-3.5 sm:space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Aspek Layanan yang Dinilai
            </h3>

            {ratingPoints.map((point) => {
              const currentScore = scores[point.id] || 5;
              const hoverScore = hoverScores[point.id];
              const displayScore = hoverScore || currentScore;
              const labelInfo = getScoreLabel(displayScore);

              return (
                <div
                  key={point.id}
                  id={`rating-row-${point.id}`}
                  className="p-3.5 sm:p-4 rounded-xl border border-slate-200 hover:border-teal-300 bg-slate-50/50 hover:bg-white transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                      {point.name}
                    </h4>
                    {point.description && (
                      <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                        {point.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    {/* Star Rating Buttons (44px touch targets on mobile) */}
                    <div
                      role="radiogroup"
                      aria-label={`Nilai aspek ${point.name}`}
                      className="flex items-center gap-1"
                      onMouseLeave={() => setHoverScore(point.id, 0)}
                    >
                      {[1, 2, 3, 4, 5].map((starVal) => {
                        const isActive = starVal <= displayScore;
                        return (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={starVal === currentScore}
                            key={starVal}
                            id={`star-${point.id}-${starVal}`}
                            onClick={() => setPointScore(point.id, starVal)}
                            onMouseEnter={() => setHoverScore(point.id, starVal)}
                            className="p-2 sm:p-2 rounded-xl transition active:scale-125 focus:outline-hidden min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer hover:bg-amber-50"
                            title={`${starVal} Bintang - ${getScoreLabel(starVal).text}`}
                            aria-label={`${starVal} Bintang (${getScoreLabel(starVal).text})`}
                          >
                            <Star
                              className={`w-6 h-6 sm:w-5 sm:h-5 ${
                                isActive
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300 hover:text-amber-300'
                              } transition-colors`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    {/* Badge Label */}
                    <span
                      className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-1.5 rounded-lg border min-w-[84px] sm:min-w-[90px] text-center shrink-0 ${labelInfo.color}`}
                    >
                      {labelInfo.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Overall Comments */}
          <div>
            <label
              htmlFor="overall-rating-comment"
              className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2"
            >
              Ulasan / Komentar Tambahan (Opsional)
            </label>
            <textarea
              id="overall-rating-comment"
              rows={3}
              value={overallComment}
              onChange={(e) => setOverallComment(e.target.value)}
              placeholder="Ceritakan pengalaman Anda secara umum, hal yang sudah sangat memuaskan, atau hal yang masih perlu ditingkatkan..."
              className="w-full text-base sm:text-sm p-3.5 rounded-xl border border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-hidden transition placeholder:text-slate-400 text-slate-900"
            ></textarea>
          </div>

          {/* Reporter info */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Pengirim Penilaian
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer p-1 -ml-1 sm:ml-0 rounded-lg">
                <input
                  type="checkbox"
                  id="rating-anonymous-toggle"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4"
                />
                <span className="text-xs text-slate-700 font-semibold select-none">
                  Kirim Anonim
                </span>
              </label>
            </div>

            {isAnonymous ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed">
                <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Penilaian Anda akan disimpan tanpa mencantumkan identitas pribadi.
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nama Anda (Opsional)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    id="rating-reporter-name"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full text-base sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-teal-500 outline-hidden"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setPublicPage('landing')}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition text-center"
            >
              Batal
            </button>
            <button
              type="submit"
              id="btn-submit-rating"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs sm:text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Penilaian</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
