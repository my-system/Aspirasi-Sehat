import {
  Complaint,
  GeneralSettings,
  Profile,
  QRCodeLocation,
  SatisfactionRating,
  ServicePoint,
  Suggestion,
} from '../types';

const STORAGE_KEYS = {
  SERVICE_POINTS: 'qr_feedback_service_points_v1',
  COMPLAINTS: 'qr_feedback_complaints_v1',
  SUGGESTIONS: 'qr_feedback_suggestions_v1',
  RATINGS: 'qr_feedback_ratings_v1',
  QR_CODES: 'qr_feedback_qrcodes_v1',
  PROFILES: 'qr_feedback_profiles_v1',
  SETTINGS: 'qr_feedback_settings_v1',
  ACTIVE_USER: 'qr_feedback_active_user_v1',
};

export const INITIAL_SERVICE_POINTS: ServicePoint[] = [
  {
    id: 'sp-1',
    name: 'Waktu Tunggu Pelayanan',
    category: 'both',
    description: 'Kecepatan pemanggilan antrean pendaftaran dan konsultasi',
    isActive: true,
    orderIndex: 1,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-2',
    name: 'Keramahan & Kesopanan Petugas',
    category: 'both',
    description: 'Sikap sopan santun, empati, dan keramahan staf meja pendaftaran & perawat',
    isActive: true,
    orderIndex: 2,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-3',
    name: 'Kebersihan & Kenyamanan Ruangan',
    category: 'both',
    description: 'Kebersihan tempat duduk, suhu AC, toilet, dan fasilitas lobi',
    isActive: true,
    orderIndex: 3,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-4',
    name: 'Kejelasan Petunjuk & Informasi',
    category: 'both',
    description: 'Papan petunjuk arah, penjelasan alur pendaftaran, dan informasi biaya',
    isActive: true,
    orderIndex: 4,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-5',
    name: 'Kecepatan Pengambilan Obat / Farmasi',
    category: 'both',
    description: 'Durasi penyiapan resep dan edukasi penggunaan obat di loket apotek',
    isActive: true,
    orderIndex: 5,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-6',
    name: 'Fasilitas Parkir & Keamanan',
    category: 'both',
    description: 'Kerapian parkir kendaraan roda 2 dan 4, serta keamanan area',
    isActive: true,
    orderIndex: 6,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-7',
    name: 'Ketepatan Jam Mulai Pelayanan',
    category: 'komplain',
    description: 'Kesesuaian jadwal buka loket dan kehadiran dokter',
    isActive: true,
    orderIndex: 7,
    createdAt: '2026-08-01T08:00:00Z',
  },
];

export const INITIAL_QR_CODES: QRCodeLocation[] = [
  {
    id: 'qr-1',
    label: 'Meja Pendaftaran Utama (Lobi Depan)',
    locationNote: 'Ditempel di meja loket pendaftaran nomor 1-3 lobi utama',
    code: 'meja-utama',
    targetUrl: '?location=meja-utama',
    scanCount: 142,
    isActive: true,
    createdAt: '2026-08-10T09:00:00Z',
  },
  {
    id: 'qr-2',
    label: 'Meja Resepsionis Poli Umum',
    locationNote: 'Ditempel di meja perawat sebelum masuk ruang periksa',
    code: 'poli-umum',
    targetUrl: '?location=poli-umum',
    scanCount: 98,
    isActive: true,
    createdAt: '2026-08-10T09:30:00Z',
  },
  {
    id: 'qr-3',
    label: 'Loket Kasir & Pembayaran',
    locationNote: 'Ditempel persis di samping mesin EDC loket kasir',
    code: 'kasir-depan',
    targetUrl: '?location=kasir-depan',
    scanCount: 84,
    isActive: true,
    createdAt: '2026-08-12T10:00:00Z',
  },
  {
    id: 'qr-4',
    label: 'Ruang Tunggu Farmasi & Apotek',
    locationNote: 'Ditempel di pilar samping loket penyerahan obat',
    code: 'apotek-farmasi',
    targetUrl: '?location=apotek-farmasi',
    scanCount: 115,
    isActive: true,
    createdAt: '2026-08-15T11:00:00Z',
  },
];

export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'usr-1',
    fullName: 'Dr. Hendra Wijaya, Sp.PK',
    role: 'owner',
    email: 'hendra.wijaya@sentosa-health.id',
    phone: '0812-3456-7890',
  },
  {
    id: 'usr-2',
    fullName: 'Siti Rahmawati, S.Tr.Kes',
    role: 'staff',
    email: 'siti.rahma@sentosa-health.id',
    phone: '0813-9876-5432',
  },
  {
    id: 'usr-3',
    fullName: 'Budi Santoso, A.Md.RMIK',
    role: 'staff',
    email: 'budi.santoso@sentosa-health.id',
    phone: '0857-1122-3344',
  },
];

export const INITIAL_SETTINGS: GeneralSettings = {
  businessName: 'Klinik Pratama & Apotek Sehat Sentosa',
  businessType: 'Fasilitas Pelayanan Kesehatan & Apotek',
  welcomeMessage:
    'Kenyamanan dan kepuasan Anda adalah prioritas utama kami. Sampaikan kritik, komplain, atau masukan berharga Anda agar kami dapat terus berbenah.',
  thankYouMessage:
    'Terima kasih telah meluangkan waktu memberikan masukan. Kami berkomitmen menindaklanjuti setiap kendala demi kenyamanan bersama.',
  address: 'Jl. Pemuda No. 88, Sukamaju, Jakarta Timur',
  phoneContact: '(021) 8877-6655 / WhatsApp CS: 0812-9988-7766',
  allowAnonymous: true,
  enablePhotoUpload: true,
  notificationWhatsApp: '0812-9988-7766',
  notificationEmail: 'pengaduan@sentosa-health.id',
};

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-1',
    ticketNumber: 'KMP-20260902-001',
    servicePointId: 'sp-1',
    servicePointName: 'Waktu Tunggu Pelayanan',
    description:
      'Nomor antrean A-24 dipanggil hampir 45 menit padahal layar monitor menunjukkan loket 2 kosong. Mohon petugas lebih tanggap mengarahkan nomor urut.',
    reporterName: 'Bapak Ahmad Fauzi',
    reporterContact: '0812-8877-1234',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran Utama (Lobi Depan)',
    status: 'baru',
    urgency: 'tinggi',
    createdAt: '2026-09-02T14:20:00Z',
  },
  {
    id: 'cmp-2',
    ticketNumber: 'KMP-20260901-002',
    servicePointId: 'sp-3',
    servicePointName: 'Kebersihan & Kenyamanan Ruangan',
    description:
      'Pendingin ruangan (AC) di sayap barat ruang tunggu poli terasa panas dan mengeluarkan suara berisik sejak pagi.',
    reporterName: 'Ibu Ratna Dewi',
    reporterContact: '0856-7788-9900',
    isAnonymous: false,
    locationId: 'qr-2',
    locationLabel: 'Meja Resepsionis Poli Umum',
    status: 'diproses',
    urgency: 'normal',
    adminNotes:
      'Sudah dikoordinasikan dengan teknisi HVAC, perbaikan dijadwalkan selesai sore ini pukul 17:00.',
    handledBy: 'usr-2',
    handledByName: 'Siti Rahmawati, S.Tr.Kes',
    createdAt: '2026-09-01T10:15:00Z',
  },
  {
    id: 'cmp-3',
    ticketNumber: 'KMP-20260830-003',
    servicePointId: 'sp-2',
    servicePointName: 'Keramahan & Kesopanan Petugas',
    description:
      'Petugas di meja pendaftaran berbicara agak ketus saat ditanya persyaratan rujukan BPJS.',
    isAnonymous: true,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran Utama (Lobi Depan)',
    status: 'selesai',
    urgency: 'tinggi',
    adminNotes:
      'Sudah dilakukan briefing & evaluasi pelayanan prima bagi staf pendaftaran shift pagi pada 31 Agustus 2026.',
    handledBy: 'usr-1',
    handledByName: 'Dr. Hendra Wijaya, Sp.PK',
    createdAt: '2026-08-30T11:40:00Z',
    resolvedAt: '2026-08-31T09:00:00Z',
  },
];

export const INITIAL_SUGGESTIONS: Suggestion[] = [
  {
    id: 'sug-1',
    ticketNumber: 'MSK-20260902-001',
    message:
      'Alangkah baiknya jika disediakan dispenser air minum atau standing charger HP di sekitar ruang tunggu meja pendaftaran, terutama untuk keluarga pasien yang menunggu lama.',
    reporterName: 'Dimas Prasetyo',
    reporterContact: '0878-1234-5678',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran Utama (Lobi Depan)',
    status: 'baru',
    createdAt: '2026-09-02T13:10:00Z',
  },
  {
    id: 'sug-2',
    ticketNumber: 'MSK-20260829-002',
    message:
      'Bisa dibuatkan fitur notifikasi WhatsApp saat obat di apotek sudah siap diambil, jadi tidak perlu berdiri menunggu di depan loket farmasi.',
    reporterName: 'Nurul Hidayah',
    isAnonymous: false,
    locationId: 'qr-4',
    locationLabel: 'Ruang Tunggu Farmasi & Apotek',
    status: 'ditindaklanjuti',
    adminNotes:
      'Ide sangat bagus, sedang dikaji bersama tim IT SIMRS untuk integrasi WhatsApp gateway farmasi kuartal depan.',
    createdAt: '2026-08-29T16:45:00Z',
  },
];

export const INITIAL_RATINGS: SatisfactionRating[] = [
  {
    id: 'rat-1',
    sessionId: 'sess-101',
    ticketNumber: 'RTG-20260902-001',
    items: [
      { servicePointId: 'sp-1', servicePointName: 'Waktu Tunggu Pelayanan', score: 3 },
      { servicePointId: 'sp-2', servicePointName: 'Keramahan & Kesopanan Petugas', score: 5 },
      { servicePointId: 'sp-3', servicePointName: 'Kebersihan & Kenyamanan Ruangan', score: 4 },
      { servicePointId: 'sp-4', servicePointName: 'Kejelasan Petunjuk & Informasi', score: 5 },
      { servicePointId: 'sp-5', servicePointName: 'Kecepatan Pengambilan Obat / Farmasi', score: 4 },
      { servicePointId: 'sp-6', servicePointName: 'Fasilitas Parkir & Keamanan', score: 4 },
    ],
    averageScore: 4.17,
    overallComment: 'Pelayanan dokter dan perawat ramah sekali, hanya antrean apotek agak padat.',
    reporterName: 'Eka Saputra',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran Utama (Lobi Depan)',
    createdAt: '2026-09-02T15:30:00Z',
  },
  {
    id: 'rat-2',
    sessionId: 'sess-102',
    ticketNumber: 'RTG-20260901-002',
    items: [
      { servicePointId: 'sp-1', servicePointName: 'Waktu Tunggu Pelayanan', score: 4 },
      { servicePointId: 'sp-2', servicePointName: 'Keramahan & Kesopanan Petugas', score: 5 },
      { servicePointId: 'sp-3', servicePointName: 'Kebersihan & Kenyamanan Ruangan', score: 5 },
      { servicePointId: 'sp-4', servicePointName: 'Kejelasan Petunjuk & Informasi', score: 5 },
      { servicePointId: 'sp-5', servicePointName: 'Kecepatan Pengambilan Obat / Farmasi', score: 5 },
      { servicePointId: 'sp-6', servicePointName: 'Fasilitas Parkir & Keamanan', score: 4 },
    ],
    averageScore: 4.67,
    overallComment: 'Klinik bersih, wangi, petugas meja depan sangat sigap membantu lansia.',
    isAnonymous: true,
    locationId: 'qr-2',
    locationLabel: 'Meja Resepsionis Poli Umum',
    createdAt: '2026-09-01T11:20:00Z',
  },
  {
    id: 'rat-3',
    sessionId: 'sess-103',
    ticketNumber: 'RTG-20260831-003',
    items: [
      { servicePointId: 'sp-1', servicePointName: 'Waktu Tunggu Pelayanan', score: 3 },
      { servicePointId: 'sp-2', servicePointName: 'Keramahan & Kesopanan Petugas', score: 4 },
      { servicePointId: 'sp-3', servicePointName: 'Kebersihan & Kenyamanan Ruangan', score: 3 },
      { servicePointId: 'sp-4', servicePointName: 'Kejelasan Petunjuk & Informasi', score: 4 },
      { servicePointId: 'sp-5', servicePointName: 'Kecepatan Pengambilan Obat / Farmasi', score: 3 },
      { servicePointId: 'sp-6', servicePointName: 'Fasilitas Parkir & Keamanan', score: 3 },
    ],
    averageScore: 3.33,
    overallComment: 'Tempat parkir motor agak sempit di jam sibuk, selebihnya cukup baik.',
    isAnonymous: true,
    locationId: 'qr-3',
    locationLabel: 'Loket Kasir & Pembayaran',
    createdAt: '2026-08-31T14:10:00Z',
  },
];

// Helper functions for LocalStorage persistence
export function getStoredData<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch (error) {
    console.warn(`Error reading key ${key} from localStorage`, error);
    return defaultValue;
  }
}

export function setStoredData<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Dispatch custom event for cross-component and same-window reactivity
    window.dispatchEvent(new CustomEvent('qr_storage_updated', { detail: { key } }));
  } catch (error) {
    console.error(`Error saving key ${key} to localStorage`, error);
  }
}

export function resetAllToDefault(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.SERVICE_POINTS, JSON.stringify(INITIAL_SERVICE_POINTS));
  localStorage.setItem(STORAGE_KEYS.QR_CODES, JSON.stringify(INITIAL_QR_CODES));
  localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(INITIAL_PROFILES));
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(INITIAL_COMPLAINTS));
  localStorage.setItem(STORAGE_KEYS.SUGGESTIONS, JSON.stringify(INITIAL_SUGGESTIONS));
  localStorage.setItem(STORAGE_KEYS.RATINGS, JSON.stringify(INITIAL_RATINGS));
  localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, JSON.stringify(INITIAL_PROFILES[0]));
  window.dispatchEvent(new CustomEvent('qr_storage_updated', { detail: { key: 'all' } }));
}

export { STORAGE_KEYS };
