import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertCircle,
  Lightbulb,
  Star,
  ArrowRight,
  ShieldCheck,
  Search,
  Clock,
  HeartHandshake,
  Maximize2,
  X,
  Building2,
  Armchair,
} from 'lucide-react';
import { ClinicImage } from '../common/ClinicImage';

export const LandingView: React.FC = () => {
  const { setPublicPage, setIsTrackingOpen, complaints, settings } = useApp();

  const [activePhoto, setActivePhoto] = useState<'waiting' | 'front'>('waiting');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const activeComplaintsCount = complaints.filter(
    (c) => c.status === 'baru' || c.status === 'diproses'
  ).length;

  return (
    <div id="landing-view-container" className="space-y-6">
      {/* 3 Core Feedback Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Card 1: Komplain */}
        <div
          id="card-komplain"
          onClick={() => setPublicPage('komplain')}
          className="group relative bg-white rounded-2xl border-2 border-rose-100 hover:border-rose-400 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-300"></div>

          <div className="relative z-10">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-3.5 sm:mb-4 group-hover:bg-rose-600 group-hover:text-white transition-colors duration-200 shadow-2xs">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Sampaikan Komplain
              </h3>
              <span className="text-[10px] sm:text-[11px] font-semibold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                Respon Cepat
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Laporkan keluhan waktu tunggu, sikap petugas, fasilitas rusak, atau kendala lain agar segera diperbaiki oleh pengawas.
            </p>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-rose-700 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform">
            <span>Isi Form Komplain</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Masukan & Saran */}
        <div
          id="card-masukan"
          onClick={() => setPublicPage('masukan')}
          className="group relative bg-white rounded-2xl border-2 border-amber-100 hover:border-amber-400 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-300"></div>

          <div className="relative z-10">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3.5 sm:mb-4 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-200 shadow-2xs">
              <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Masukan &amp; Saran
              </h3>
              <span className="text-[10px] sm:text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Ide Positif
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Punya usulan alur layanan, penambahan fasilitas, atau ide perbaikan fasilitas? Suara Anda sangat berarti untuk kemajuan kami.
            </p>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-amber-700 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform">
            <span>Tulis Masukan Bebas</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Rating Kepuasan */}
        <div
          id="card-rating"
          onClick={() => setPublicPage('rating')}
          className="group relative bg-white rounded-2xl border-2 border-teal-100 hover:border-teal-400 p-5 sm:p-6 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-bl-full -z-0 group-hover:scale-110 transition-transform duration-300"></div>

          <div className="relative z-10">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-3.5 sm:mb-4 group-hover:bg-teal-600 group-hover:text-white transition-colors duration-200 shadow-2xs">
              <Star className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Rating Kepuasan
              </h3>
              <span className="text-[10px] sm:text-[11px] font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                1–5 Bintang
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Beri nilai bintang untuk keramahan petugas, kebersihan ruang tunggu, kecepatan pelayanan, dan fasilitas keseluruhan.
            </p>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-teal-700 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform">
            <span>Beri Penilaian Cepat</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Ticket Tracking Strip */}
      <div
        id="ticket-tracking-banner"
        className="bg-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3 sm:gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-800 text-teal-400 flex items-center justify-center shrink-0 border border-slate-700">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
              Lacak Status Penanganan Komplain Anda
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
              Punya nomor tiket (misal: KMP-20260902-001)? Pantau tindak lanjut staf secara transparan.
            </p>
          </div>
        </div>
        <button
          id="btn-open-tracking-modal"
          onClick={() => setIsTrackingOpen(true)}
          className="w-full sm:w-auto px-4 py-3 sm:py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition shrink-0 flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]"
        >
          <span>Cek Tiket Sekarang</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* About & Facility Showcase Section */}
      <div
        id="about-facility-showcase"
        className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Interactive Photo Showcase */}
          <div className="lg:col-span-5 relative flex flex-col min-h-[260px] lg:min-h-[320px] bg-slate-900 group">
            <div className="flex-1 w-full relative">
              <ClinicImage
                src={
                  activePhoto === 'waiting'
                    ? '/images/foto-ruang-tunggu.jpg'
                    : '/images/foto-tampak-depan.jpg'
                }
                alt={
                  activePhoto === 'waiting'
                    ? 'Foto Ruang Tunggu Rumah Sehat BAZNAS Palu'
                    : 'Foto Gedung Tampak Depan Rumah Sehat BAZNAS Palu'
                }
                fallbackType={activePhoto}
                darkOverlay={false}
                className="h-full w-full min-h-[220px]"
              />

              {/* Enlarge button */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-xs transition shadow-sm cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                title="Perbesar Foto"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">Lihat Penuh</span>
              </button>
            </div>

            {/* Photo Switcher Pills */}
            <div className="p-2.5 bg-slate-950/80 backdrop-blur-sm border-t border-white/10 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActivePhoto('waiting')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activePhoto === 'waiting'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                <Armchair className="w-3.5 h-3.5" />
                <span>Ruang Tunggu</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePhoto('front')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activePhoto === 'front'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Tampak Depan</span>
              </button>
            </div>
          </div>

          {/* About Text & Clinic Details */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pelayanan Kesehatan BAZNAS</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-snug">
                Tentang {settings.businessName}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {settings.aboutText ||
                  'Rumah Sehat BAZNAS Palu hadir sebagai bagian dari program layanan kesehatan BAZNAS untuk masyarakat Kota Palu. Kami berkomitmen memberikan pelayanan kesehatan yang mudah diakses, ramah, dan berkualitas.'}
              </p>
            </div>

            {/* Quick Clinic Info Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs text-slate-700">
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">
                  📍
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-[11px]">Alamat Klinik</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2">
                    {settings.address || 'Jl. WR. Supratman No. 13, Kel. Lere, Kec. Palu Barat, Kota Palu'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">
                  ⏰
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-[11px]">Jam Operasional</p>
                  <p className="text-[11px] text-slate-500">
                    {settings.operatingHours || 'Sen-Jum: 08.00-20.00 | Sab: 08.00-19.00'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">
                  📞
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-[11px]">Telepon / WhatsApp</p>
                  <p className="text-[11px] text-slate-500 font-semibold">
                    {settings.phoneContact || '+62 812 4599 1119'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-[10px]">
                  📷
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 text-[11px]">Instagram</p>
                  <p className="text-[11px] text-emerald-700 font-bold">
                    {settings.instagram || '@rumahsehatbaznaspalu'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 flex items-center justify-between border-b border-white/10 text-white">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400">
                  {activePhoto === 'waiting' ? 'Ruang Tunggu Pasien' : 'Gedung Tampak Depan'}
                </span>
                <span className="text-[11px] text-slate-400">&bull; Rumah Sehat BAZNAS Palu</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 sm:p-4 flex items-center justify-center bg-black/40 max-h-[75vh] overflow-hidden">
              <img
                src={
                  activePhoto === 'waiting'
                    ? '/images/foto-ruang-tunggu.jpg'
                    : '/images/foto-tampak-depan.jpg'
                }
                alt="Foto Fasilitas"
                className="max-h-[70vh] w-auto object-contain rounded-xl shadow-lg"
              />
            </div>
            <div className="p-3 bg-slate-900/90 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActivePhoto('waiting')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    activePhoto === 'waiting' ? 'bg-emerald-600 text-white' : 'hover:bg-white/10'
                  }`}
                >
                  Ruang Tunggu
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhoto('front')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    activePhoto === 'front' ? 'bg-emerald-600 text-white' : 'hover:bg-white/10'
                  }`}
                >
                  Tampak Depan
                </button>
              </div>
              <span className="text-[11px] text-slate-400">Dokumentasi Fasilitas Resmi</span>
            </div>
          </div>
        </div>
      )}

      {/* Trust & Privacy Footnotes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200">
          <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-800">Opsi 100% Anonim</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Anda tidak diwajibkan mencantumkan nama atau nomor HP jika ingin menyampaikan keluhan secara rahasia.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200">
          <Clock className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-800">Langsung Masuk Dashboard</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Semua komplain dan masukan terkirim seketika ke layar pengelola dan segera diproses.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200">
          <HeartHandshake className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-slate-800">Komitmen Evaluasi</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Setiap catatan dievaluasi harian untuk peningkatan standar kenyamanan dan keramahan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
