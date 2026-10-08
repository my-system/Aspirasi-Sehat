import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import QRCode from 'qrcode';
import {
  QrCode,
  Plus,
  Download,
  Printer,
  ExternalLink,
  Trash2,
  MapPin,
  X,
  Scan,
  CheckCircle2,
  Building2,
  Sparkles,
} from 'lucide-react';
import { QRCodeLocation } from '../../types';

export const QRCodeManager: React.FC = () => {
  const {
    qrCodes,
    addQRCode,
    deleteQRCode,
    settings,
    setActiveLocation,
    setMode,
    setPublicPage,
    recordScan,
    addToast,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [printModalLocation, setPrintModalLocation] = useState<QRCodeLocation | null>(null);
  const [standeeType, setStandeeType] = useState<'a6' | 'square'>('a6');

  // Form states
  const [label, setLabel] = useState('');
  const [locationNote, setLocationNote] = useState('');
  const [code, setCode] = useState('');

  // Cache of QR data URLs for rendering
  const [qrImages, setQrImages] = useState<Record<string, string>>({});

  useEffect(() => {
    // Generate QR images for all locations targeting direct public URL
    qrCodes.forEach(async (q) => {
      try {
        const baseUrl = 'https://aspirasi-sehat.vercel.app';
        const fullUrl = `${baseUrl}/?location=${q.code}`;
        const url = await QRCode.toDataURL(fullUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        });
        setQrImages((prev) => ({ ...prev, [q.id]: url }));
      } catch (err) {
        console.error('Failed to generate QR', err);
      }
    });
  }, [qrCodes]);

  const handleAddQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    const slug =
      code.trim() ||
      label
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-');

    addQRCode({
      label: label.trim(),
      locationNote: locationNote.trim() || undefined,
      code: slug,
      targetUrl: `https://aspirasi-sehat.vercel.app/?location=${slug}`,
      isActive: true,
    });

    setIsAddModalOpen(false);
    setLabel('');
    setLocationNote('');
    setCode('');
  };

  const downloadQR = (loc: QRCodeLocation) => {
    const dataUrl = qrImages[loc.id];
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.download = `QR-${loc.code}.png`;
    link.href = dataUrl;
    link.click();

    addToast({
      type: 'success',
      title: 'QR Code Diunduh',
      message: `File QR untuk "${loc.label}" berhasil disimpan.`,
    });
  };

  const simulateScan = (loc: QRCodeLocation) => {
    recordScan(loc.id);
    setActiveLocation(loc);
    setMode('public');
    setPublicPage('landing');
    addToast({
      type: 'info',
      title: 'Simulasi Scan Berhasil',
      message: `Anda dialihkan ke layar pengunjung untuk ${loc.label}.`,
    });
  };

  const triggerPrint = () => {
    window.print();
  };

  return (
    <div id="qr-code-manager-page" className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Generator &amp; Titik Meja QR Code
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Buat dan cetak kartu QR Code untuk ditempel di meja pendaftaran, poli dokter, kasir, atau ruang farmasi.
          </p>
        </div>
        <button
          id="btn-add-qr-desk"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Titik Meja Baru</span>
        </button>
      </div>

      {/* Grid of QR Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {qrCodes.map((loc) => {
          const qrSrc = qrImages[loc.id];
          return (
            <div
              key={loc.id}
              id={`qr-desk-card-${loc.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-indigo-300 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    Slug: {loc.code}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {loc.scanCount}x Di-Scan
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {loc.label}
                </h3>
                {loc.locationNote && (
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {loc.locationNote}
                  </p>
                )}

                {/* QR Preview Box */}
                <div className="my-4 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center">
                  {qrSrc ? (
                    <img
                      src={qrSrc}
                      alt={`QR Code ${loc.label}`}
                      className="w-40 h-40 bg-white p-2 rounded-lg shadow-2xs"
                    />
                  ) : (
                    <div className="w-40 h-40 flex items-center justify-center text-slate-400 text-xs">
                      Membuat QR Code...
                    </div>
                  )}
                  <p className="text-[10px] text-emerald-800 font-mono mt-2 text-center truncate max-w-full font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    https://aspirasi-sehat.vercel.app/?location={loc.code}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  id={`btn-simulate-scan-${loc.id}`}
                  onClick={() => simulateScan(loc)}
                  className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <Scan className="w-3.5 h-3.5" />
                  <span>Simulasikan Scan Pengunjung</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPrintModalLocation(loc)}
                    className="flex-1 py-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Cetak Standee Meja</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadQR(loc)}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition"
                    title="Download PNG QR"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {qrCodes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus titik meja "${loc.label}"?`)) {
                          deleteQRCode(loc.id);
                        }
                      }}
                      className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition"
                      title="Hapus Titik Meja"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add New QR Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Tambah Titik Meja / Standee QR
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddQR} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Titik / Label Meja *
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Contoh: Meja Pendaftaran 2, Loket Kasir Lantai 2"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Kode / Slug Unik (Opsional)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Contoh: meja-2, kasir-lt2"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Digunakan pada URL query ?location=...
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Catatan Lokasi Fisik (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={locationNote}
                  onChange={(e) => setLocationNote(e.target.value)}
                  placeholder="Contoh: Di samping komputer petugas nomor 2, depan ruang tunggu A"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
                ></textarea>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition"
                >
                  Buat QR Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Tent Card / Standee Preview Modal */}
      {printModalLocation && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[95vh] animate-in fade-in zoom-in-95">
            {/* Header Toolbar (no-print) */}
            <div className="no-print p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-xs font-bold text-slate-900">
                  Pratinjau Cetak Stand Meja
                </span>
                <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg text-[11px] font-semibold ml-2">
                  <button
                    type="button"
                    onClick={() => setStandeeType('a6')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      standeeType === 'a6'
                        ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Stand Akrilik A6
                  </button>
                  <button
                    type="button"
                    onClick={() => setStandeeType('square')}
                    className={`px-2.5 py-1 rounded-md transition ${
                      standeeType === 'square'
                        ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Format Persegi
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={triggerPrint}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak (Ctrl+P)</span>
                </button>
                <button
                  onClick={() => setPrintModalLocation(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Standee Design Sheet */}
            <div className="p-4 sm:p-8 overflow-y-auto flex-1 flex flex-col items-center justify-center bg-slate-100 print:bg-white print:p-0">
              {standeeType === 'a6' ? (
                /* Format Standee Akrilik A6 Standar Rumah Sakit (105mm x 148mm) */
                <div
                  id="printable-document"
                  className="bg-white rounded-3xl border-4 border-emerald-800 p-6 sm:p-7 max-w-xs w-full shadow-xl text-center flex flex-col items-center print:border-2 print:border-emerald-800 print:shadow-none print:m-auto print:max-w-[105mm] relative overflow-hidden"
                >
                  {/* Background Silhouette */}
                  <div 
                    className="absolute inset-0 z-0 opacity-[0.12] mix-blend-multiply grayscale contrast-150 print:opacity-[0.15]"
                    style={{
                      backgroundImage: 'url(/images/klinik_bg.jpg)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }}
                  />

                  {/* Top emerald accent ribbon */}
                  <div className="relative z-10 w-full bg-emerald-700 text-white py-1 px-2 rounded-t-xl -mt-6 sm:-mt-7 mb-4 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Layanan Bebas Biaya Bagi Mustahik</span>
                  </div>

                  {/* Official RSB Logo Header */}
                  <div className="relative z-10 w-14 h-14 rounded-2xl bg-white p-1 border border-slate-200 shadow-2xs mb-2 flex items-center justify-center overflow-hidden">
                    <img
                      src="/images/logo_rsb.png"
                      alt="Logo Rumah Sehat BAZNAS Palu"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h2 className="relative z-10 text-sm sm:text-base font-black text-slate-900 tracking-tight leading-tight">
                    {settings.businessName}
                  </h2>
                  <p className="relative z-10 text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                    Kota Palu &bull; Sulawesi Tengah
                  </p>

                  <div className="relative z-10 mt-2.5 inline-block px-3 py-1 rounded-full bg-emerald-50/90 backdrop-blur-xs border border-emerald-300 text-emerald-900 text-[11px] font-bold">
                    📍 {printModalLocation.label}
                  </div>

                  {/* Main Instruction */}
                  <div className="relative z-10 my-3.5">
                    <p className="text-[11px] font-black uppercase tracking-wider text-rose-600 bg-rose-50/90 backdrop-blur-xs px-3 py-1 rounded-full border border-rose-200 inline-block">
                      SCAN DENGAN KAMERA HP ANDA
                    </p>
                    <p className="text-xs font-bold text-slate-900 mt-1.5 leading-snug drop-shadow-sm bg-white/50 py-0.5 px-2 rounded-lg">
                      Sampaikan Komplain, Masukan, atau Rating Kepuasan Pelayanan
                    </p>
                  </div>

                  {/* Big QR Image with Target Frame */}
                  <div className="relative z-10 p-2.5 bg-white rounded-2xl border-2 border-slate-900 shadow-sm inline-block">
                    {qrImages[printModalLocation.id] ? (
                      <img
                        src={qrImages[printModalLocation.id]}
                        alt="QR Code Meja"
                        className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
                      />
                    ) : (
                      <div className="w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center text-xs text-slate-400">
                        Membuat QR...
                      </div>
                    )}
                  </div>

                  {/* 3 Step Icons in Mini Pills */}
                  <div className="relative z-10 grid grid-cols-3 gap-1.5 my-3 w-full text-[9px] font-bold text-slate-700">
                    <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg border border-slate-200">
                      1. Buka Kamera
                    </div>
                    <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg border border-slate-200">
                      2. Arahkan QR
                    </div>
                    <div className="bg-white/80 backdrop-blur-xs p-1.5 rounded-lg border border-slate-200">
                      3. Tulis Aspirasi
                    </div>
                  </div>

                  {/* Footnote */}
                  <div className="relative z-10 pt-2 border-t border-slate-300/50 w-full text-center">
                    <p className="text-[10px] text-slate-700 font-bold">
                      ✓ Bisa Kirim Anonim &bull; ✓ Langsung Ditindaklanjuti
                    </p>
                    <p className="text-[9px] text-slate-500 mt-0.5">
                      Customer Care / WA: {settings.phoneContact}
                    </p>
                    <p className="text-[8px] text-slate-400">
                      Jl. WR. Supratman No. 13, Lere, Palu Barat
                    </p>
                  </div>
                </div>
              ) : (
                /* Format Standee Persegi Kompak */
                <div
                  id="printable-document"
                  className="bg-white rounded-3xl border-4 border-slate-900 p-6 sm:p-8 max-w-sm w-full shadow-lg text-center flex flex-col items-center print:border-2 print:border-slate-800 print:shadow-none print:m-auto print:max-w-[130mm] relative overflow-hidden"
                >
                  {/* Background Silhouette */}
                  <div 
                    className="absolute inset-0 z-0 opacity-[0.12] mix-blend-multiply grayscale contrast-150 print:opacity-[0.15]"
                    style={{
                      backgroundImage: 'url(/images/klinik_bg.jpg)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }}
                  />
                  
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-white p-1 border border-slate-200 shadow-xs mb-2 flex items-center justify-center overflow-hidden">
                    <img
                      src="/images/logo_rsb.png"
                      alt="Logo Rumah Sehat BAZNAS Palu"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h2 className="relative z-10 text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight">
                    {settings.businessName}
                  </h2>
                  <p className="relative z-10 text-[11px] font-bold text-emerald-800 uppercase tracking-wider mt-0.5">
                    Kota Palu
                  </p>
                  <div className="relative z-10 mt-2 inline-block px-3 py-1 rounded-full bg-emerald-50/90 backdrop-blur-xs border border-emerald-200 text-emerald-900 text-[11px] font-bold">
                    📍 {printModalLocation.label}
                  </div>

                  <div className="relative z-10 my-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 bg-rose-50/90 backdrop-blur-xs px-3 py-1 rounded-full border border-rose-200 inline-block">
                      SCAN DENGAN KAMERA HP ANDA
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 mt-2 drop-shadow-sm bg-white/50 py-1 px-3 rounded-xl inline-block">
                      Sampaikan Komplain, Masukan, atau Nilai Kepuasan Pelayanan
                    </p>
                  </div>

                  <div className="relative z-10 p-3 bg-white rounded-2xl border-2 border-slate-900 shadow-xs inline-block">
                    {qrImages[printModalLocation.id] ? (
                      <img
                        src={qrImages[printModalLocation.id]}
                        alt="QR Code"
                        className="w-44 h-44 sm:w-48 sm:h-48"
                      />
                    ) : (
                      <div className="w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center text-xs text-slate-400">Loading...</div>
                    )}
                  </div>

                  <div className="relative z-10 mt-4 pt-3 border-t border-slate-300/50 w-full">
                    <p className="text-[11px] text-slate-800 font-bold">
                      ✓ Tanpa perlu install aplikasi &bull; ✓ Bisa kirim anonim
                    </p>
                    <p className="text-[10px] text-slate-600 mt-1 font-semibold">
                      Customer Care / WhatsApp: {settings.phoneContact}
                    </p>
                    <p className="text-[9px] text-slate-500 mt-0.5">
                      Jl. WR. Supratman No. 13, Lere, Palu Barat
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
