import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lightbulb,
  ArrowLeft,
  Send,
  MapPin,
  Shield,
  User,
  Phone,
  AlertCircle,
} from 'lucide-react';

export const SuggestionForm: React.FC = () => {
  const { submitSuggestion, setPublicPage, activeLocation } = useApp();

  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!message.trim() || message.trim().length < 5) {
      setErrorMsg('Mohon tuliskan masukan atau saran Anda minimal 5 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitSuggestion({
        message: message.trim(),
        reporterName: isAnonymous ? undefined : reporterName.trim(),
        reporterContact: isAnonymous ? undefined : reporterContact.trim(),
        isAnonymous,
      });
    } catch (err) {
      setErrorMsg('Terjadi kesalahan saat mengirim saran.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="suggestion-form-wrapper" className="max-w-2xl mx-auto">
      <button
        id="btn-back-to-landing-from-suggestion"
        onClick={() => setPublicPage('landing')}
        className="inline-flex items-center gap-2 py-1.5 px-2.5 -ml-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 active:bg-slate-100 mb-3 sm:mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Pilihan Menu</span>
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-amber-50 border-b border-amber-100 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Formulir Masukan &amp; Ide Perbaikan
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                Ide dan saran Anda membantu kami menciptakan pengalaman pelayanan yang lebih nyaman.
              </p>
            </div>
          </div>

          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2 text-xs text-amber-800 bg-white/75 px-3 py-1.5 rounded-lg border border-amber-200">
            <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="suggestion-message"
                className="text-xs font-bold text-slate-800 uppercase tracking-wider"
              >
                Tuliskan Saran atau Masukan Anda *
              </label>
              <span className="text-[11px] text-slate-400">
                {message.length} karakter
              </span>
            </div>
            <textarea
              id="suggestion-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Contoh: Saran agar di area ruang tunggu disediakan dispenser air minum atau colokan charger HP, serta alur pendaftaran obat di apotek dibuatkan nomor antrean digital..."
              className="w-full text-base sm:text-sm p-3.5 rounded-xl border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-hidden transition placeholder:text-slate-400 text-slate-900"
            ></textarea>
          </div>

          {/* Reporter identity */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Identitas Anda (Opsional)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer p-1 -ml-1 sm:ml-0 rounded-lg">
                <input
                  type="checkbox"
                  id="anonymous-suggestion-toggle"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <span className="text-xs text-slate-700 font-semibold select-none">
                  Kirim Secara Anonim
                </span>
              </label>
            </div>

            {isAnonymous ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed">
                <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Saran akan terkirim tanpa nama atau kontak Anda.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nama Anda (Opsional)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      id="suggestion-reporter-name"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Nama Lengkap"
                      className="w-full text-base sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-amber-500 outline-hidden"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    No. WhatsApp (Opsional)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      id="suggestion-reporter-contact"
                      value={reporterContact}
                      onChange={(e) => setReporterContact(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full text-base sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-amber-500 outline-hidden"
                    />
                  </div>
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
              id="btn-submit-suggestion"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white text-xs sm:text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim Masukan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
