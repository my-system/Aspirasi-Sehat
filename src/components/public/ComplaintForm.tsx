import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  HelpCircle,
  Image as ImageIcon,
  MapPin,
  Send,
  Shield,
  Trash2,
  User,
  Phone,
} from 'lucide-react';

import { compressImage } from '../../lib/interactionUtils';

export const ComplaintForm: React.FC = () => {
  const {
    servicePoints,
    activeLocation,
    submitComplaint,
    setPublicPage,
    settings,
  } = useApp();

  const availablePoints = servicePoints.filter(
    (sp) => sp.isActive && (sp.category === 'komplain' || sp.category === 'both')
  );

  const [servicePointId, setServicePointId] = useState<string>(
    availablePoints.length > 0 ? availablePoints[0].id : ''
  );
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'tinggi' | 'kritis'>('normal');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [photoSize, setPhotoSize] = useState<string | undefined>(undefined);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Anti-spam simple challenge
  const [mathAnswer, setMathAnswer] = useState('');

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Hanya file gambar (JPG, PNG, WEBP) yang diperbolehkan.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Ukuran file foto maksimal 15 MB.');
      return;
    }

    setErrorMsg(null);
    setIsCompressing(true);

    try {
      // Auto compress image to max 1280px and ~200-350KB
      const compressed = await compressImage(file, 1280, 1280, 0.78);
      setPhotoName(file.name);
      setPhotoSize(
        compressed.sizeKb > 1024
          ? `${(compressed.sizeKb / 1024).toFixed(1)} MB (dari ${(compressed.originalSizeKb / 1024).toFixed(1)} MB)`
          : `${compressed.sizeKb} KB (dikompresi dari ${compressed.originalSizeKb} KB)`
      );
      setPhotoUrl(compressed.dataUrl);
    } catch {
      setErrorMsg('Gagal memproses dan mengompresi foto. Silakan coba foto lain.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!servicePointId) {
      setErrorMsg('Silakan pilih kategori komplain terlebih dahulu.');
      return;
    }

    if (!description.trim() || description.trim().length < 10) {
      setErrorMsg('Mohon jelaskan komplain Anda minimal 10 karakter.');
      return;
    }

    if (!isAnonymous && !reporterName.trim()) {
      setErrorMsg('Mohon tuliskan nama Anda jika tidak memilih anonim.');
      return;
    }

    if (mathAnswer.trim() !== '7') {
      setErrorMsg('Jawaban verifikasi keamanan salah (Berapa 3 + 4 ?).');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitComplaint({
        servicePointId,
        description: description.trim(),
        photoUrl,
        reporterName: isAnonymous ? undefined : reporterName.trim(),
        reporterContact: isAnonymous ? undefined : reporterContact.trim(),
        isAnonymous,
        urgency,
      });
    } catch (err) {
      setErrorMsg('Terjadi kesalahan saat mengirim komplain. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="complaint-form-wrapper" className="max-w-2xl mx-auto">
      {/* Top Back Nav */}
      <button
        id="btn-back-to-landing"
        onClick={() => setPublicPage('landing')}
        className="inline-flex items-center gap-2 py-1.5 px-2.5 -ml-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 active:bg-slate-100 mb-3 sm:mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Pilihan Menu</span>
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Ribbon */}
        <div className="bg-rose-50 border-b border-rose-100 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Formulir Penyampaian Komplain
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                Masukan Anda akan ditinjau langsung oleh tim manajemen dan pengawas pelayanan.
              </p>
            </div>
          </div>

          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center gap-2 text-xs text-rose-800 bg-white/75 px-3 py-1.5 rounded-lg border border-rose-200">
            <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span className="font-semibold">Lokasi Terdeteksi:</span>
            <span className="truncate max-w-[200px] sm:max-w-none">
              {activeLocation ? activeLocation.label : 'Meja Pendaftaran Utama'}
            </span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          {errorMsg && (
            <div
              id="form-error-alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Category Selection */}
          <div>
            <label
              htmlFor="complaint-category"
              className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2"
            >
              Pilih Kategori Kendala / Poin Layanan *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {availablePoints.map((sp) => {
                const isSelected = servicePointId === sp.id;
                return (
                  <button
                    type="button"
                    key={sp.id}
                    id={`select-category-${sp.id}`}
                    onClick={() => setServicePointId(sp.id)}
                    className={`text-left p-3.5 sm:p-3 rounded-xl border text-xs transition-all flex items-start justify-between gap-2 min-h-[52px] active:scale-[0.99] ${
                      isSelected
                        ? 'border-rose-600 bg-rose-50/60 text-rose-950 font-semibold shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div>
                      <p className="leading-snug text-xs sm:text-xs font-medium">{sp.name}</p>
                      {sp.description && (
                        <p className="text-[11px] text-slate-500 font-normal mt-0.5 line-clamp-1">
                          {sp.description}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <div className="w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Urgency Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Tingkat Urgensi
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {(
                [
                  { key: 'normal', label: 'Biasa', sub: 'Standar' },
                  { key: 'tinggi', label: 'Tinggi', sub: 'Butuh Cepat' },
                  { key: 'kritis', label: 'Kritis', sub: 'Mendesak' },
                ] as const
              ).map((u) => (
                <label
                  key={u.key}
                  className={`text-center py-2.5 px-2 rounded-xl border text-xs font-semibold cursor-pointer transition flex flex-col justify-center items-center active:scale-[0.98] ${
                    urgency === u.key
                      ? 'border-rose-600 bg-rose-50 text-rose-900 ring-1 ring-rose-500 shadow-2xs font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="urgency"
                    value={u.key}
                    checked={urgency === u.key}
                    onChange={() => setUrgency(u.key)}
                    className="sr-only"
                  />
                  <span>{u.label}</span>
                  <span className="text-[10px] text-slate-400 font-normal mt-0.5 hidden xs:inline">
                    {u.sub}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* 3. Description Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="complaint-description"
                className="text-xs font-bold text-slate-800 uppercase tracking-wider"
              >
                Uraian Kendala / Komplain *
              </label>
              <span className="text-[11px] text-slate-400">
                {description.length} karakter (min. 10)
              </span>
            </div>
            <textarea
              id="complaint-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan secara detail kejadian atau kendala yang Anda alami (misal: jam kejadian, nomor antrean, loket bersangkutan, atau sikap petugas)..."
              className="w-full text-base sm:text-sm p-3.5 rounded-xl border border-slate-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-hidden transition placeholder:text-slate-400 text-slate-900"
            ></textarea>
          </div>

          {/* 4. Optional Photo Upload */}
          {settings.enablePhotoUpload && (
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Lampirkan Foto Bukti (Opsional)
              </label>
              {photoUrl ? (
                <div className="flex items-start gap-4 p-3 bg-slate-50 border border-slate-200 rounded-2xl">
                  <div className="relative rounded-xl overflow-hidden shrink-0 border border-slate-300">
                    <img
                      src={photoUrl}
                      alt="Bukti Komplain"
                      className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {photoName || 'Foto Terlampir'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoUrl(undefined);
                          setPhotoName(undefined);
                          setPhotoSize(undefined);
                        }}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Hapus foto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {photoSize && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{photoSize}</p>
                    )}
                    <p className="text-[11px] text-emerald-600 font-semibold mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Foto siap dilampirkan pada tiket</span>
                    </p>
                  </div>
                </div>
              ) : isCompressing ? (
                <div className="border-2 border-dashed border-rose-300 rounded-xl p-6 flex flex-col items-center justify-center bg-rose-50/40 text-center animate-pulse">
                  <div className="w-8 h-8 rounded-full border-2 border-rose-600 border-t-transparent animate-spin mb-2" />
                  <span className="text-xs font-bold text-rose-700">
                    Mengompresi resolusi foto agar ringan &amp; hemat kuota...
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    Mohon tunggu sebentar
                  </span>
                </div>
              ) : (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition text-center ${
                    isDragging
                      ? 'border-rose-500 bg-rose-50/50 scale-[1.01]'
                      : 'border-slate-300 hover:border-rose-400 bg-slate-50/50 hover:bg-rose-50/20 active:bg-rose-50/30'
                  }`}
                >
                  <Camera className="w-7 h-7 text-slate-400 mb-1.5" />
                  <span className="text-xs font-semibold text-slate-700">
                    Tarik dan lepaskan foto ke sini, atau klik untuk memilih
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    Kamera HP / Galeri foto (Otomatis dikompresi ringan &bull; Maks. 15 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          {/* 5. Reporter Identity Section */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Identitas Pelapor
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer p-1 -ml-1 sm:ml-0 rounded-lg">
                <input
                  type="checkbox"
                  id="anonymous-toggle"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
                />
                <span className="text-xs text-slate-700 font-semibold select-none">
                  Kirim Secara Anonim (Rahasia)
                </span>
              </label>
            </div>

            {isAnonymous ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5 leading-relaxed">
                <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  Identitas Anda dirahasiakan sepenuhnya. Anda tetap mendapatkan Nomor Tiket untuk memantau status tindak lanjut.
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nama Lengkap *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      id="reporter-name-input"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full text-base sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-rose-500 outline-hidden"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nomor WhatsApp / HP (Opsional)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      id="reporter-contact-input"
                      value={reporterContact}
                      onChange={(e) => setReporterContact(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full text-base sm:text-sm pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 bg-white focus:border-rose-500 outline-hidden"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 6. Anti-Spam Math Check */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-xs text-slate-700 font-medium">
              Verifikasi anti-bot: Berapa hasil dari <strong>3 + 4</strong> ?
            </span>
            <input
              type="text"
              id="anti-spam-math-input"
              value={mathAnswer}
              onChange={(e) => setMathAnswer(e.target.value)}
              placeholder="Jawaban"
              maxLength={2}
              className="w-full sm:w-24 text-center text-sm px-2.5 py-2 rounded-lg border border-slate-300 bg-white focus:border-rose-500 outline-hidden font-bold"
            />
          </div>

          {/* Submit Actions */}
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
              id="btn-submit-complaint"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs sm:text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span>Mengirim...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Kirim Komplain Sekarang</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
