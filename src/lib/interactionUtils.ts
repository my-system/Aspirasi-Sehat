/**
 * Image Compression Utility
 * Resizes an image file in the browser using HTML Canvas to reduce payload size.
 * Keeps resolution sharp (max dimension 1280px) and compresses to lightweight JPEG (~150-350KB).
 */
export async function compressImage(
  file: File,
  maxWidth = 1280,
  maxHeight = 1280,
  quality = 0.78
): Promise<{ dataUrl: string; sizeKb: number; originalSizeKb: number }> {
  return new Promise((resolve, reject) => {
    const originalSizeKb = Math.round(file.size / 1024);
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };

    reader.onerror = (err) => reject(err);

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Calculate aspect ratio preserving dimensions
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // Fallback to original
        resolve({
          dataUrl: img.src,
          sizeKb: originalSizeKb,
          originalSizeKb,
        });
        return;
      }

      // Smooth rendering
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Output as standard JPEG
      const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      // Rough estimation of base64 size in KB
      const compressedSizeKb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);

      resolve({
        dataUrl: compressedDataUrl,
        sizeKb: compressedSizeKb,
        originalSizeKb,
      });
    };

    img.onerror = (err) => reject(err);

    reader.readAsDataURL(file);
  });
}

/**
 * Web Audio & Haptic Feedback Utility
 * Uses Web Audio API oscillator for pleasant click sound and navigator.vibrate for mobile haptic feedback.
 */
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a pleasant, subtle, warm chime sound when user rates or clicks stars.
 * Frequency scales pleasantly with star rating (1 to 5).
 */
export function playStarFeedback(starScore: number = 5): void {
  // 1. Haptic feedback on supported mobile devices
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(starScore >= 4 ? [12, 30, 15] : 15);
    } catch {
      // ignore silently if vibration is blocked
    }
  }

  // 2. Gentle synthesized melodic tone
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    // Musical pentatonic frequencies for stars 1 to 5 (Warm, pleasant clinic feel)
    const pitches = [261.63, 293.66, 329.63, 392.0, 523.25]; // C4, D4, E4, G4, C5
    const freq = pitches[Math.max(0, Math.min(starScore - 1, pitches.length - 1))];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    // Warm bell envelope: quick attack, smooth soft decay
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {
    // Audio contexts might be blocked until first user interaction; ignore silently
  }
}

/**
 * Normalizes Indonesian phone numbers into international WhatsApp format (628...)
 * Examples:
 * - "08123456789" -> "628123456789"
 * - "+62 812-3456-789" -> "628123456789"
 * - "8123456789" -> "628123456789"
 */
export function formatIndonesianWhatsAppNumber(phone: string): string {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9]/g, '');

  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  } else if (!cleaned.startsWith('62') && cleaned.length >= 9) {
    cleaned = '62' + cleaned;
  }

  return cleaned;
}

/**
 * Builds an official polite WhatsApp follow-up link for the patient
 */
export function createWhatsAppFollowUpUrl(
  phone: string,
  complaint: {
    ticketNumber: string;
    reporterName?: string;
    servicePointName: string;
    status: string;
    adminNotes?: string;
  }
): string {
  const normalizedPhone = formatIndonesianWhatsAppNumber(phone);
  const patientName =
    complaint.reporterName && complaint.reporterName !== 'Anonim'
      ? complaint.reporterName
      : 'Bapak/Ibu';

  let statusText = 'sedang kami proses';
  if (complaint.status === 'selesai') {
    statusText = 'telah selesai kami tindaklanjuti';
  } else if (complaint.status === 'ditolak') {
    statusText = 'telah kami tinjau';
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://aspirasi-sehat.vercel.app';
  const trackUrl = `${origin}/?track=${encodeURIComponent(complaint.ticketNumber)}`;

  const message = `*TINDAK LANJUT ASPIRASI - RUMAH SEHAT BAZNAS PALU*

Yth. ${patientName},
Terima kasih atas aspirasi/komplain yang telah disampaikan terkait layanan *${complaint.servicePointName}* (No. Tiket: *${complaint.ticketNumber}*).

Status penanganan saat ini: *${statusText.toUpperCase()}*.
${complaint.adminNotes ? `\n*Catatan Solusi Petugas:*\n"${complaint.adminNotes}"\n` : ''}
Untuk memantau rincian status tiket Anda secara berkala, silakan klik tautan resmi berikut:
${trackUrl}

Kenyamanan dan mutu pelayanan Anda adalah prioritas kami.
_Rumah Sehat BAZNAS Palu - Melayani Sepenuh Hati_`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Computes Service Level Agreement (SLA) status for complaints
 */
export interface SLAInfo {
  ageHours: number;
  label: string;
  urgencyLevel: 'normal' | 'warning' | 'urgent';
  badgeClass: string;
  isOverdue: boolean;
}

export function computeComplaintSLA(createdAt: string, status: string): SLAInfo {
  const createdDate = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - createdDate.getTime();
  const ageHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));

  // If already resolved or rejected, SLA is complete
  if (status === 'selesai' || status === 'ditolak') {
    return {
      ageHours,
      label: 'Selesai',
      urgencyLevel: 'normal',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      isOverdue: false,
    };
  }

  // If in progress
  if (status === 'diproses') {
    return {
      ageHours,
      label: `${ageHours} jam lalu (Diproses)`,
      urgencyLevel: ageHours > 48 ? 'warning' : 'normal',
      badgeClass: ageHours > 48 ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-blue-50 text-blue-700 border-blue-200',
      isOverdue: ageHours > 48,
    };
  }

  // Status is 'baru'
  if (ageHours >= 24) {
    const days = Math.floor(ageHours / 24);
    return {
      ageHours,
      label: `⚠️ Belum Ditangani (${days > 1 ? `${days} hari` : `${ageHours} jam`})`,
      urgencyLevel: 'urgent',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse font-bold',
      isOverdue: true,
    };
  } else if (ageHours >= 6) {
    return {
      ageHours,
      label: `Perlu Respon (${ageHours} jam lalu)`,
      urgencyLevel: 'warning',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 font-semibold',
      isOverdue: false,
    };
  } else {
    return {
      ageHours,
      label: ageHours === 0 ? 'Baru saja (<1 jam)' : `${ageHours} jam lalu`,
      urgencyLevel: 'normal',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      isOverdue: false,
    };
  }
}

/**
 * Gentle notification chime for new incoming complaints / alerts in admin
 */
export function playNotificationChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Gentle 2-tone melodic chime: G5 (784Hz) -> C6 (1046.5Hz)
    osc.frequency.setValueAtTime(783.99, ctx.currentTime);
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.48);
  } catch {
    // silently catch if audio blocked
  }
}

