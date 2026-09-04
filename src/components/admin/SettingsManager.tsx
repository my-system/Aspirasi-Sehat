import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Save,
  Building2,
  MessageSquare,
  Phone,
  ShieldCheck,
  Check,
  ImageIcon,
  CheckCircle2,
  Eye,
} from 'lucide-react';

export const SettingsManager: React.FC = () => {
  const { settings, updateSettings, addToast } = useApp();

  const [form, setForm] = useState({ ...settings });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div id="settings-manager-page" className="max-w-3xl space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Pengaturan Umum &amp; Identitas Usaha
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Konfigurasikan nama instansi/klinik/bisnis, pesan yang tampil pada pengunjung, serta nomor kontak customer care.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
        {/* Section 1: Business Identity */}
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-600" />
            <span>Identitas Bisnis / Instansi</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nama Bisnis / Instansi / Fasilitas *
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden font-semibold text-slate-900"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Kategori / Jenis Layanan
              </label>
              <input
                type="text"
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                placeholder="Pelayanan Kesehatan & Klinik Masyarakat"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nomor Telepon &amp; WhatsApp CS
              </label>
              <input
                type="text"
                value={form.phoneContact}
                onChange={(e) => setForm({ ...form, phoneContact: e.target.value, notificationWhatsApp: e.target.value })}
                placeholder="+62 812 4599 1119"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Email Resmi Klinik / Pengaduan
              </label>
              <input
                type="email"
                value={form.notificationEmail || ''}
                onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })}
                placeholder="rumahsehatbaznaspalu@gmail.com"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Jam Operasional
              </label>
              <input
                type="text"
                value={form.operatingHours || ''}
                onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
                placeholder="Senin-Jumat 08.00-20.00, Sabtu 08.00-19.00, Minggu Tutup"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Akun Instagram
              </label>
              <input
                type="text"
                value={form.instagram || ''}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                placeholder="@rumahsehatbaznaspalu"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Path File Logo (/images/logo_rsb.png)
              </label>
              <input
                type="text"
                value={form.logoUrl || ''}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="/images/logo_rsb.png"
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Alamat Fisik / Lokasi Klinik
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Tentang Klinik (Ditampilkan di Bagian Fasilitas)
              </label>
              <textarea
                rows={2}
                value={form.aboutText || ''}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                placeholder="Rumah Sehat BAZNAS Palu hadir sebagai bagian dari program layanan kesehatan BAZNAS..."
                className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
              />
            </div>

            {/* Asset Visual Live Status Box */}
            <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-900">
                    Aset Visual Resmi Klinik Terpasang
                  </span>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Status: Aktif &amp; Terhubung
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-xl border border-slate-200 p-1 flex items-center justify-center bg-white mb-2 overflow-hidden shadow-xs">
                    <img
                      src="/images/logo_rsb.png"
                      alt="Logo RSB"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-800">Logo RSB Palu</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Vektor / High-Res</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center text-center">
                  <div className="w-full h-14 rounded-xl border border-slate-200 overflow-hidden mb-2 shadow-xs">
                    <img
                      src="/images/foto-tampak-depan.jpg"
                      alt="Tampak Depan"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-800">Gedung Depan</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Banner Utama</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center text-center">
                  <div className="w-full h-14 rounded-xl border border-slate-200 overflow-hidden mb-2 shadow-xs">
                    <img
                      src="/images/foto-ruang-tunggu.jpg"
                      alt="Ruang Tunggu"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-800">Ruang Tunggu</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Lobby &amp; Meja</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col items-center text-center">
                  <div className="w-full h-14 rounded-xl border border-slate-200 overflow-hidden mb-2 shadow-xs">
                    <img
                      src="/images/foto-ruang-pemeriksaan.jpg"
                      alt="Ruang Tindakan Medis"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-800">Ruang Medis</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Pemeriksaan Pasien</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Messages displayed to public */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <span>Pesan Tampilan Pengunjung (Scan QR)</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Pesan Sambutan (Di Halaman Awal Setelah Scan)
              </label>
              <textarea
                rows={3}
                value={form.welcomeMessage}
                onChange={(e) => setForm({ ...form, welcomeMessage: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden leading-relaxed"
              ></textarea>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Pesan Konfirmasi (Halaman Terima Kasih)
              </label>
              <textarea
                rows={3}
                value={form.thankYouMessage}
                onChange={(e) => setForm({ ...form, thankYouMessage: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden leading-relaxed"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Section 3: Toggles */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Kebijakan Formulir Pengunjung</span>
          </h3>

          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
              <input
                type="checkbox"
                checked={form.allowAnonymous}
                onChange={(e) => setForm({ ...form, allowAnonymous: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Izinkan Pengunjung Melapor Secara Anonim (Tanpa Nama &amp; Kontak)
                </span>
                <span className="text-[11px] text-slate-500">
                  Direkomendasikan agar pengunjung merasa aman menyampaikan kritik jujur tanpa takut.
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
              <input
                type="checkbox"
                checked={form.enablePhotoUpload}
                onChange={(e) =>
                  setForm({ ...form, enablePhotoUpload: e.target.checked })
                }
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Aktifkan Lampiran Foto Bukti pada Form Komplain
                </span>
                <span className="text-[11px] text-slate-500">
                  Memungkinkan pengunjung melampirkan foto antrean, fasilitas rusak, atau bukti pendukung.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            id="btn-save-general-settings"
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
};
