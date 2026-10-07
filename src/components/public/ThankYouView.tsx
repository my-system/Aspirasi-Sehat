import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  Copy,
  Home,
  MessageCircle,
  Search,
  ExternalLink,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BrandLogo } from '../common/BrandLogo';

export const ThankYouView: React.FC = () => {
  const {
    latestSubmission,
    setPublicPage,
    settings,
    setIsTrackingOpen,
    setTrackingTicket,
    addToast,
  } = useApp();

  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const copyTicket = () => {
    if (!latestSubmission?.ticketNumber) return;
    navigator.clipboard.writeText(latestSubmission.ticketNumber);
    addToast({
      type: 'success',
      title: 'Nomor Tiket Disalin',
      message: `${latestSubmission.ticketNumber} siap disimpan.`,
    });
  };

  const getTitle = () => {
    if (latestSubmission?.type === 'komplain') return 'Komplain Berhasil Diterima';
    if (latestSubmission?.type === 'masukan') return 'Masukan & Saran Berhasil Dikirim';
    return 'Terima Kasih Atas Penilaian Anda';
  };

  const shareToWhatsApp = () => {
    if (!latestSubmission?.ticketNumber) return;
    const ticket = latestSubmission.ticketNumber;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aspirasi-sehat.vercel.app';
    const trackUrl = `${origin}/?track=${encodeURIComponent(ticket)}`;
    const text = `*BUKTI PENYAMPAIAN ASPIRASI - RUMAH SEHAT BAZNAS PALU*\n\nNomor Tiket: *${ticket}*\nJenis: *${latestSubmission.type === 'komplain' ? 'Komplain Pelayanan' : 'Masukan & Saran'}*\nWaktu: ${new Date().toLocaleString('id-ID')}\n\nPantau status tindak lanjut tiket Anda di sini:\n${trackUrl}\n\n_Simpan pesan ini sebagai bukti tanda terima resmi._`;
    
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div id="thank-you-view" className="max-w-xl mx-auto text-center py-3 sm:py-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-10 relative overflow-hidden">
        {/* Brand Banner */}
        <div className="flex justify-center mb-5">
          <BrandLogo size="md" showText={true} textColor="text-slate-900" subtextColor="text-emerald-700" />
        </div>

        {/* Glow Header */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xs ring-6 sm:ring-8 ring-emerald-50">
          <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
        </div>

        <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {getTitle()}
        </h2>

        <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
          {latestSubmission?.message || settings.thankYouMessage}
        </p>

        {/* Ticket Box if applicable */}
        {latestSubmission?.ticketNumber && (
          <div className="my-5 sm:my-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-md mx-auto">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Kode / Nomor Tiket Anda
            </span>
            <div className="mt-1.5 flex items-center justify-center gap-2">
              <span className="font-mono text-lg sm:text-2xl font-black text-slate-900 tracking-wider">
                {latestSubmission.ticketNumber}
              </span>
              <button
                id="copy-ticket-btn"
                onClick={copyTicket}
                className="p-2 rounded-lg text-teal-700 bg-teal-50 hover:bg-teal-100 active:bg-teal-200 border border-teal-200 transition"
                title="Salin Nomor Tiket"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            
            {/* Direct WhatsApp Save Ticket Button */}
            <div className="mt-3.5 pt-3 border-t border-slate-200/80">
              <button
                id="btn-save-to-whatsapp"
                type="button"
                onClick={shareToWhatsApp}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs active:scale-[0.99]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Simpan Tiket ke WhatsApp Saya</span>
              </button>
              <p className="text-[11px] text-slate-500 mt-2">
                Kirimkan tautan pelacakan ke nomor WhatsApp pribadi Anda agar bukti tiket tidak hilang.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2">
          {latestSubmission?.type === 'komplain' && (
            <button
              id="btn-track-ticket-from-thankyou"
              onClick={() => {
                if (latestSubmission?.ticketNumber) {
                  setTrackingTicket(latestSubmission.ticketNumber);
                }
                setIsTrackingOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs active:scale-[0.99]"
            >
              <Search className="w-4 h-4" />
              <span>Pantau Status Tiket</span>
            </button>
          )}

          <button
            id="btn-return-home"
            onClick={() => setPublicPage('landing')}
            className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        {/* WhatsApp CS Link if available */}
        {settings.notificationWhatsApp && (
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Butuh bantuan darurat saat ini juga?</span>
            </div>
            <a
              href={`https://wa.me/${settings.notificationWhatsApp.replace(/[^0-9]/g, '')}?text=Halo%20saya%20sedang%20di%20loket%20pendaftaran`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 active:underline"
            >
              <span>Hubungi CS WhatsApp</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
