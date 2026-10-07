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
  Stethoscope,
  MapPin,
  Phone,
  Instagram,
  Timer,
  ExternalLink,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { ClinicImage } from '../common/ClinicImage';
import { ASSETS } from '../../lib/assets';

export const LandingView: React.FC = () => {
  const { setPublicPage, setIsTrackingOpen, complaints, settings } = useApp();

  const [activePhoto, setActivePhoto] = useState<'waiting' | 'front' | 'examination'>('front');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div id="landing-view-container" className="space-y-5 sm:space-y-6">

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 3 Core Feedback Type Cards */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Card 1: Komplain */}
        <div
          id="card-komplain"
          onClick={() => setPublicPage('komplain')}
          className="group relative bg-white rounded-2xl border border-rose-100 hover:border-rose-300 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-250 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          {/* Decorative bg gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-rose-50/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="absolute top-0 right-0 w-28 h-28 bg-rose-50 rounded-bl-[3rem] -z-0 group-hover:scale-110 transition-transform duration-300" />

          <div className="relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-100 to-rose-200 text-rose-700 flex items-center justify-center mb-4 group-hover:from-rose-600 group-hover:to-rose-700 group-hover:text-white transition-all duration-250 shadow-sm">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                Sampaikan Komplain
              </h3>
              <span className="shrink-0 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 mt-0.5">
                Respon Cepat
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Laporkan keluhan waktu tunggu, sikap petugas, atau fasilitas agar segera diperbaiki.
            </p>
          </div>

          <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-rose-600 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform duration-200">
            <span>Isi Form Komplain</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 2: Masukan & Saran */}
        <div
          id="card-masukan"
          onClick={() => setPublicPage('masukan')}
          className="group relative bg-white rounded-2xl border border-amber-100 hover:border-amber-300 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-250 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="absolute top-0 right-0 w-28 h-28 bg-amber-50 rounded-bl-[3rem] -z-0 group-hover:scale-110 transition-transform duration-300" />

          <div className="relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 text-amber-700 flex items-center justify-center mb-4 group-hover:from-amber-500 group-hover:to-amber-600 group-hover:text-white transition-all duration-250 shadow-sm">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                Masukan &amp; Saran
              </h3>
              <span className="shrink-0 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 mt-0.5">
                Ide Positif
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Punya usulan alur layanan atau ide perbaikan fasilitas? Suara Anda sangat berarti.
            </p>
          </div>

          <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-amber-600 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform duration-200">
            <span>Tulis Masukan Bebas</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Card 3: Rating Kepuasan */}
        <div
          id="card-rating"
          onClick={() => setPublicPage('rating')}
          className="group relative bg-white rounded-2xl border border-teal-100 hover:border-teal-300 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-250 cursor-pointer flex flex-col justify-between overflow-hidden active:scale-[0.98]"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-teal-50/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="absolute top-0 right-0 w-28 h-28 bg-teal-50 rounded-bl-[3rem] -z-0 group-hover:scale-110 transition-transform duration-300" />

          <div className="relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-100 to-teal-200 text-teal-700 flex items-center justify-center mb-4 group-hover:from-teal-600 group-hover:to-teal-700 group-hover:text-white transition-all duration-250 shadow-sm">
              <Star className="w-6 h-6" />
            </div>
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                Rating Kepuasan
              </h3>
              <span className="shrink-0 text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200 mt-0.5">
                1–5 Bintang
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Beri nilai untuk keramahan petugas, kebersihan, dan kecepatan pelayanan klinik.
            </p>
          </div>

          <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-teal-600 font-semibold text-xs sm:text-sm group-hover:translate-x-1 transition-transform duration-200">
            <span>Beri Penilaian Cepat</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* Alur 3 Langkah Mudah Penyampaian Aspirasi */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Alur Mudah Penyampaian Aspirasi &amp; Komplain
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cepat, transparan, dan identitas Anda dijamin aman
            </p>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
            ✓ Bebas Biaya &bull; Tanpa Ribet
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
              1
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Scan QR Code di Meja</h4>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                Arahkan kamera HP ke barcode meja loket atau akses langsung website ini tanpa perlu instal aplikasi.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
              2
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Sampaikan Aspirasi</h4>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                Tulis keluhan, kritik membangun, atau nilai kepuasan bintang. Anda bebas memilih opsi <strong>Anonim</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
              3
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">Petugas Menindaklanjuti</h4>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                Dapatkan nomor tiket resmi, simpan ke WhatsApp Anda, dan pantau penyelesaian keluhan secara terbuka.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 4 Pilar Komitmen Mutu Layanan (Memperkaya Layout Widescreen) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            title: 'Respon Cepat',
            desc: 'Ditindaklanjuti tim piket RSB',
            badge: 'Prioritas',
            color: 'text-rose-700 bg-rose-50 border-rose-100',
            dot: 'bg-rose-500',
          },
          {
            title: '100% Rahasia',
            desc: 'Pilihan pelaporan anonim aman',
            badge: 'Terlindungi',
            color: 'text-emerald-700 bg-emerald-50 border-emerald-100',
            dot: 'bg-emerald-500',
          },
          {
            title: 'Evaluasi Harian',
            desc: 'Catatan dibahas rutin manajemen',
            badge: 'Akuntabel',
            color: 'text-blue-700 bg-blue-50 border-blue-100',
            dot: 'bg-blue-500',
          },
          {
            title: 'Standar Mutu BAZNAS',
            desc: 'Pelayanan ramah bagi mustahik',
            badge: 'Amanah',
            color: 'text-teal-700 bg-teal-50 border-teal-100',
            dot: 'bg-teal-500',
          },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`p-3.5 sm:p-4 rounded-2xl border ${item.color} flex flex-col justify-between transition hover:shadow-xs`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs sm:text-[13px] font-bold text-slate-900 flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                {item.title}
              </span>
              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-white/80 border border-current/15">
                {item.badge}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* Ticket Tracking Banner */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        id="ticket-tracking-banner"
        className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-4 sm:p-5 shadow-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border border-slate-700/50"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/10 text-teal-400 flex items-center justify-center shrink-0 border border-white/10">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
              Lacak Status Penanganan Komplain Anda
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Punya nomor tiket (misal: KMP-20260902-001)? Pantau progres secara transparan.
            </p>
          </div>
        </div>
        <button
          id="btn-open-tracking-modal"
          onClick={() => setIsTrackingOpen(true)}
          className="w-full sm:w-auto px-5 py-2.5 bg-teal-500 hover:bg-teal-400 active:bg-teal-600 text-slate-950 font-bold text-xs rounded-xl transition-all duration-200 shrink-0 flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]"
        >
          <span>Cek Tiket Sekarang</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* About & Facility Showcase */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        id="about-facility-showcase"
        className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">

          {/* Left: Photo Showcase */}
          <div className="relative flex flex-col min-h-[280px] lg:min-h-[400px] bg-slate-900">
            {/* Image area */}
            <div className="flex-1 w-full relative overflow-hidden">
              {/* Transition wrapper */}
              <img
                key={activePhoto}
                src={
                  activePhoto === 'waiting'
                    ? ASSETS.fotoRuangTunggu
                    : activePhoto === 'front'
                    ? ASSETS.fotoTampakDepan
                    : ASSETS.fotoRuangPemeriksaan
                }
                alt={
                  activePhoto === 'waiting'
                    ? 'Ruang Tunggu & Resepsionis Rumah Sehat BAZNAS Palu'
                    : activePhoto === 'front'
                    ? 'Gedung Tampak Depan Klinik Pratama Rumah Sehat BAZNAS Palu'
                    : 'Ruang Pemeriksaan Medis Rumah Sehat BAZNAS Palu'
                }
                className="w-full h-full object-cover absolute inset-0 transition-opacity duration-500"
                loading="lazy"
              />

              {/* Photo label overlay bottom-left */}
              <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-sm text-white text-[11px] font-semibold flex items-center gap-1.5 border border-white/10">
                {activePhoto === 'waiting' ? (
                  <><Armchair className="w-3.5 h-3.5 text-emerald-400" /><span>Ruang Tunggu &amp; Resepsionis</span></>
                ) : activePhoto === 'front' ? (
                  <><Building2 className="w-3.5 h-3.5 text-emerald-400" /><span>Gedung Tampak Depan</span></>
                ) : (
                  <><Stethoscope className="w-3.5 h-3.5 text-emerald-400" /><span>Ruang Pemeriksaan Medis</span></>
                )}
              </div>

              {/* Enlarge button top-right */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute top-3 right-3 z-10 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white backdrop-blur-sm transition-all duration-200 shadow-sm cursor-pointer flex items-center gap-1.5 text-[11px] font-semibold border border-white/10"
                title="Perbesar Foto"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lihat Penuh</span>
              </button>
            </div>

            {/* Photo switcher tabs */}
            <div className="p-2.5 bg-slate-950 border-t border-white/5 flex items-center justify-center gap-2">
              {[
                { key: 'waiting' as const, icon: <Armchair className="w-3.5 h-3.5" />, label: 'Ruang Tunggu' },
                { key: 'front' as const, icon: <Building2 className="w-3.5 h-3.5" />, label: 'Tampak Depan' },
                { key: 'examination' as const, icon: <Stethoscope className="w-3.5 h-3.5" />, label: 'Ruang Medis' },
              ].map(({ key, icon, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivePhoto(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    activePhoto === key
                      ? 'bg-emerald-600 text-white shadow-sm scale-105'
                      : 'bg-white/8 text-slate-400 hover:bg-white/15 hover:text-slate-200'
                  }`}
                >
                  {icon}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: About Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Pelayanan Kesehatan BAZNAS</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                Tentang {settings.businessName}
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                {settings.aboutText ||
                  'Rumah Sehat BAZNAS Palu hadir sebagai bagian dari program layanan kesehatan BAZNAS untuk masyarakat Kota Palu. Kami berkomitmen memberikan pelayanan yang mudah diakses, ramah, dan berkualitas.'}
              </p>
            </div>

            {/* 4 Baris Info Klinik Terstruktur & Dioptimalkan */}
            <div className="flex flex-col gap-2.5 pt-4 border-t border-slate-100">
              {/* Baris 1: Alamat Klinik */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-emerald-50/70 hover:bg-emerald-50/90 border border-emerald-100 transition-all duration-250 group">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                      Alamat Klinik
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-700 font-medium leading-snug mt-0.5">
                      {settings.address || 'Jl. WR. Supratman No. 13, Kelurahan Lere, Kecamatan Palu Barat, Kota Palu, Sulawesi Tengah 94221'}
                    </p>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    settings.businessName + ' ' + (settings.address || 'Palu')
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 text-emerald-700 text-[11px] font-bold shadow-2xs transition-all duration-200 cursor-pointer"
                  title="Buka di Google Maps"
                >
                  <span className="hidden xs:inline">Peta</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Baris 2: Jam Operasional */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-blue-50/70 border border-blue-100 transition-all duration-250">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Timer className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider">
                      Jam Operasional
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-700 font-medium leading-snug mt-0.5">
                      {settings.operatingHours || 'Senin–Jumat 08.00–20.00, Sabtu 08.00–19.00, Minggu Tutup'}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100/90 text-blue-800 text-[10px] font-extrabold border border-blue-200 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                  <span>Buka Layanan</span>
                </span>
              </div>

              {/* Baris 3: Telepon / WhatsApp */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-violet-50/70 hover:bg-violet-50/90 border border-violet-100 transition-all duration-250 group">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-violet-800 uppercase tracking-wider">
                      Telepon / WhatsApp
                    </p>
                    <p className="text-xs sm:text-[13px] text-slate-900 font-bold leading-snug mt-0.5 font-mono">
                      {settings.phoneContact || '+62 812 4599 1119'}
                    </p>
                  </div>
                </div>
                <a
                  href={`https://wa.me/${(settings.phoneContact || '+62 812 4599 1119').replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shadow-xs transition-all duration-200 cursor-pointer active:scale-95"
                  title="Hubungi via WhatsApp"
                >
                  <span>Chat WA</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Baris 4: Instagram */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-rose-50/70 hover:bg-rose-50/90 border border-rose-100 transition-all duration-250 group">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-rose-800 uppercase tracking-wider">
                      Instagram Resmi
                    </p>
                    <p className="text-xs sm:text-[13px] text-rose-700 font-bold leading-snug mt-0.5">
                      {settings.instagram || '@rumahsehatbaznaspalu'}
                    </p>
                  </div>
                </div>
                <a
                  href={`https://instagram.com/${(settings.instagram || '@rumahsehatbaznaspalu').replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold shadow-xs transition-all duration-200 cursor-pointer active:scale-95"
                  title="Buka Akun Instagram"
                >
                  <span>Kunjungi</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* Lightbox Modal */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox header */}
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-400">
                  {activePhoto === 'waiting'
                    ? 'Ruang Tunggu & Resepsionis'
                    : activePhoto === 'front'
                    ? 'Gedung Tampak Depan'
                    : 'Ruang Pemeriksaan Medis'}
                </span>
                <span className="text-[11px] text-slate-500">&bull; Rumah Sehat BAZNAS Palu</span>
              </div>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Lightbox image */}
            <div className="flex items-center justify-center bg-black/60 max-h-[75vh] overflow-hidden">
              <img
                src={
                  activePhoto === 'waiting'
                    ? ASSETS.fotoRuangTunggu
                    : activePhoto === 'front'
                    ? ASSETS.fotoTampakDepan
                    : ASSETS.fotoRuangPemeriksaan
                }
                alt="Foto Fasilitas Klinik"
                className="max-h-[72vh] w-full object-contain"
              />
            </div>
            {/* Lightbox footer tabs */}
            <div className="px-4 py-3 bg-slate-900/90 border-t border-white/10 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {[
                  { key: 'waiting' as const, label: 'Ruang Tunggu' },
                  { key: 'front' as const, label: 'Tampak Depan' },
                  { key: 'examination' as const, label: 'Ruang Medis' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActivePhoto(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-200 ${
                      activePhoto === key ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-slate-500">Dokumentasi Fasilitas Resmi</span>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* FAQ Pelayanan Pasien (Pertanyaan yang Sering Diajukan) */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Pertanyaan yang Sering Diajukan (FAQ)
            </h3>
            <p className="text-xs text-slate-500">
              Informasi seputar penyampaian aspirasi dan perlindungan pasien di RSB Palu
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {[
            {
              q: 'Berapa lama komplain atau saran saya akan direspon?',
              a: 'Komplain akan diverifikasi dalam waktu maksimal 1x24 jam kerja oleh tim penjaminan mutu dan pengawas piket RSB Palu. Untuk keluhan mendesak, petugas ruangan akan segera bertindak langsung di lokasi.',
            },
            {
              q: 'Apakah identitas saya benar-benar dirahasiakan jika melapor?',
              a: 'Ya, 100% dijamin aman. Anda dapat memilih opsi "Anonim" saat mengisi formulir. Nama dan kontak Anda tidak akan tercatat dalam sistem maupun diketahui oleh petugas loket yang bersangkutan.',
            },
            {
              q: 'Bagaimana cara mengetahui tindak lanjut komplain saya?',
              a: 'Setelah mengirim komplain, Anda akan mendapatkan Nomor Tiket (misal: KMP-...). Anda dapat menyimpannya ke WhatsApp pribadi Anda lewat tombol yang tersedia, atau mengetikkan nomor tersebut pada menu "Cek Tiket" di website ini.',
            },
            {
              q: 'Apakah ada pungutan biaya untuk layanan pengaduan ini?',
              a: 'Seluruh fasilitas penyampaian aspirasi dan komplain ini 100% GRATIS tanpa dipungut biaya apapun. Ini adalah komitmen Rumah Sehat BAZNAS Palu dalam menjaga amanah dan kepuasan mustahik serta pasien umum.',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="border border-slate-200/80 rounded-xl overflow-hidden transition"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left p-3.5 sm:p-4 bg-slate-50/50 hover:bg-slate-50 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-slate-800 transition cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openFaq === idx ? 'rotate-180 text-teal-600' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="p-3.5 sm:p-4 bg-white text-xs sm:text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in duration-150">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* Trust & Privacy Footnotes */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        {[
          {
            icon: <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />,
            title: 'Opsi 100% Anonim',
            desc: 'Anda tidak diwajibkan mencantumkan nama atau nomor HP jika ingin menyampaikan keluhan secara rahasia.',
            bg: 'bg-emerald-50 border-emerald-100',
          },
          {
            icon: <Clock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />,
            title: 'Langsung Masuk Dashboard',
            desc: 'Semua komplain dan masukan terkirim seketika ke layar pengelola dan segera diproses.',
            bg: 'bg-blue-50 border-blue-100',
          },
          {
            icon: <HeartHandshake className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />,
            title: 'Komitmen Evaluasi',
            desc: 'Setiap catatan dievaluasi harian untuk peningkatan standar kenyamanan dan keramahan.',
            bg: 'bg-violet-50 border-violet-100',
          },
        ].map(({ icon, title, desc, bg }) => (
          <div key={title} className={`flex items-start gap-3 p-4 rounded-2xl border ${bg}`}>
            {icon}
            <div>
              <p className="text-xs font-bold text-slate-800">{title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

