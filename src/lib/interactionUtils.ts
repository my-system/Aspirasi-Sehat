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
