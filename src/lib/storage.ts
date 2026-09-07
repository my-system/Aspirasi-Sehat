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
  SERVICE_POINTS: 'rsb_palu_service_points_v2',
  COMPLAINTS: 'rsb_palu_complaints_v2',
  SUGGESTIONS: 'rsb_palu_suggestions_v2',
  RATINGS: 'rsb_palu_ratings_v2',
  QR_CODES: 'rsb_palu_qrcodes_v2',
  PROFILES: 'rsb_palu_profiles_v2',
  SETTINGS: 'rsb_palu_settings_v2',
  ACTIVE_USER: 'rsb_palu_active_user_v2',
};

export const INITIAL_SERVICE_POINTS: ServicePoint[] = [
  {
    id: 'sp-1',
    name: 'Waktu Tunggu Pendaftaran',
    category: 'both',
    description: 'Kecepatan dan ketertiban pemanggilan nomor antrean di meja pendaftaran',
    isActive: true,
    orderIndex: 1,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-2',
    name: 'Waktu Tunggu Pemeriksaan',
    category: 'both',
    description: 'Durasi menunggu hingga pasien dipanggil ke dalam ruang periksa dokter',
    isActive: true,
    orderIndex: 2,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-3',
    name: 'Keramahan Petugas Pendaftaran',
    category: 'both',
    description: 'Kesopanan, keramahan, dan sikap responsif petugas di loket pendaftaran',
    isActive: true,
    orderIndex: 3,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-4',
    name: 'Keramahan Dokter/Tenaga Medis',
    category: 'both',
    description: 'Sikap empati, keramahan, dan kesabaran dokter serta perawat saat melayani',
    isActive: true,
    orderIndex: 4,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-5',
    name: 'Kejelasan Informasi/Penjelasan',
    category: 'both',
    description: 'Kejelasan penjelasan mengenai diagnosa, resep obat, petunjuk alur, dan jadwal',
    isActive: true,
    orderIndex: 5,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-6',
    name: 'Kebersihan Ruang Tunggu',
    category: 'both',
    description: 'Kerapian, kebersihan lantai, suhu udara AC/kipas, dan kenyamanan lobi',
    isActive: true,
    orderIndex: 6,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-7',
    name: 'Kebersihan Ruang Periksa',
    category: 'both',
    description: 'Higienitas tempat tidur pemeriksaan, peralatan medis, dan kerapian ruang dokter',
    isActive: true,
    orderIndex: 7,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-8',
    name: 'Kebersihan Toilet',
    category: 'both',
    description: 'Kebersihan kloset, ketersediaan air bersih, sabun, dan aroma toilet',
    isActive: true,
    orderIndex: 8,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-9',
    name: 'Ketersediaan Obat',
    category: 'both',
    description: 'Kelengkapan stok obat sesuai resep dokter dan kecepatan penyiapan obat',
    isActive: true,
    orderIndex: 9,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-10',
    name: 'Fasilitas Tempat Duduk/Ruang Tunggu',
    category: 'both',
    description: 'Kecukupan kursi tunggu bagi pasien serta keluarga pendamping',
    isActive: true,
    orderIndex: 10,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-11',
    name: 'Kemudahan Proses Administrasi',
    category: 'both',
    description: 'Kemudahan syarat pendaftaran, validasi data pasien, dan pencatatan berkas',
    isActive: true,
    orderIndex: 11,
    createdAt: '2026-08-01T08:00:00Z',
  },
  {
    id: 'sp-12',
    name: 'Kenyamanan Parkir',
    category: 'both',
    description: 'Keamanan, keteraturan tata parkir motor dan mobil di area klinik',
    isActive: true,
    orderIndex: 12,
    createdAt: '2026-08-01T08:00:00Z',
  },
];

export const INITIAL_QR_CODES: QRCodeLocation[] = [
  {
    id: 'qr-1',
    label: 'Meja Pendaftaran & Rekam Medis (Lobi Depan)',
    locationNote: 'Ditempel di loket pendaftaran nomor 1-2 lobi depan',
    code: 'meja-pendaftaran',
    targetUrl: 'https://aspirasi-sehat.vercel.app/?location=meja-pendaftaran',
    scanCount: 184,
    isActive: true,
    createdAt: '2026-08-10T09:00:00Z',
  },
  {
    id: 'qr-2',
    label: 'Poli Pemeriksaan Dokter',
    locationNote: 'Ditempel di meja perawat sebelum masuk ke ruang dokter',
    code: 'poli-pemeriksaan',
    targetUrl: 'https://aspirasi-sehat.vercel.app/?location=poli-pemeriksaan',
    scanCount: 132,
    isActive: true,
    createdAt: '2026-08-10T09:30:00Z',
  },
  {
    id: 'qr-3',
    label: 'Loket Farmasi & Apotek',
    locationNote: 'Ditempel persis di pilar samping loket penyerahan obat',
    code: 'loket-farmasi',
    targetUrl: 'https://aspirasi-sehat.vercel.app/?location=loket-farmasi',
    scanCount: 156,
    isActive: true,
    createdAt: '2026-08-12T10:00:00Z',
  },
  {
    id: 'qr-4',
    label: 'Area Ruang Tunggu Pasien',
    locationNote: 'Ditempel di tiang tengah area kursi ruang tunggu',
    code: 'ruang-tunggu',
    targetUrl: 'https://aspirasi-sehat.vercel.app/?location=ruang-tunggu',
    scanCount: 97,
    isActive: true,
    createdAt: '2026-08-15T11:00:00Z',
  },
];

export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'admin-1',
    fullName: 'Yusuf Darwis (Administrator)',
    role: 'admin',
    email: 'yusufdarwis097@gmail.com',
    phone: '+62 812 4599 1119',
  },
];

export const INITIAL_SETTINGS: GeneralSettings = {
  businessName: 'Rumah Sehat BAZNAS Palu',
  businessType: 'Pelayanan Kesehatan & Klinik Masyarakat',
  welcomeMessage: 'Bagaimana pengalaman Anda di Rumah Sehat BAZNAS Palu hari ini?',
  thankYouMessage:
    'Terima kasih atas masukan Anda. Kami akan terus berupaya memberikan pelayanan kesehatan terbaik untuk masyarakat.',
  aboutText:
    'Rumah Sehat BAZNAS Palu hadir sebagai bagian dari program layanan kesehatan BAZNAS untuk masyarakat Kota Palu. Kami berkomitmen memberikan pelayanan kesehatan yang mudah diakses, ramah, dan berkualitas.',
  address:
    'Jl. WR. Supratman No. 13, Kelurahan Lere, Kecamatan Palu Barat, Kota Palu, Sulawesi Tengah 94221',
  phoneContact: '+62 812 4599 1119',
  notificationWhatsApp: '+62 812 4599 1119',
  notificationEmail: 'rumahsehatbaznaspalu@gmail.com',
  operatingHours: 'Senin-Jumat 08.00-20.00, Sabtu 08.00-19.00, Minggu Tutup',
  instagram: '@rumahsehatbaznaspalu',
  logoUrl: '/images/logo_rsb.png',
  allowAnonymous: true,
  enablePhotoUpload: true,
};

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-1',
    ticketNumber: 'KMP-20260902-001',
    servicePointId: 'sp-1',
    servicePointName: 'Waktu Tunggu Pendaftaran',
    description:
      'Antrean pendaftaran pagi hari agak padat sekitar pukul 09.00. Mohon kiranya ada pemanggilan yang lebih jelas atau display monitor nomor urut.',
    reporterName: 'Bapak Ahmad Fauzi',
    reporterContact: '0812-8877-1234',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran & Rekam Medis (Lobi Depan)',
    status: 'baru',
    urgency: 'tinggi',
    createdAt: '2026-09-02T14:20:00Z',
  },
  {
    id: 'cmp-2',
    ticketNumber: 'KMP-20260901-002',
    servicePointId: 'sp-6',
    servicePointName: 'Kebersihan Ruang Tunggu',
    description:
      'Kipas angin/pendingin udara di dekat sudut ruang tunggu terasa kurang sejuk saat siang hari yang terik.',
    reporterName: 'Ibu Ratna Dewi',
    reporterContact: '0856-7788-9900',
    isAnonymous: false,
    locationId: 'qr-4',
    locationLabel: 'Area Ruang Tunggu Pasien',
    status: 'diproses',
    urgency: 'normal',
    adminNotes:
      'Sedang dikoordinasikan dengan teknisi fasilitas untuk pembersihan dan penambahan kipas angin tambahan di area ruang tunggu.',
    handledBy: 'admin-1',
    handledByName: 'Yusuf Darwis (Administrator)',
    createdAt: '2026-09-01T10:15:00Z',
  },
  {
    id: 'cmp-3',
    ticketNumber: 'KMP-20260830-003',
    servicePointId: 'sp-8',
    servicePointName: 'Kebersihan Toilet',
    description:
      'Sabun cuci tangan di wastafel toilet pria habis pada siang hari.',
    isAnonymous: true,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran & Rekam Medis (Lobi Depan)',
    status: 'selesai',
    urgency: 'tinggi',
    adminNotes:
      'Petugas kebersihan telah mengisi ulang botol sabun cuci tangan dan mengecek kebersihan seluruh fasilitas sanitasi.',
    handledBy: 'admin-1',
    handledByName: 'Yusuf Darwis (Administrator)',
    createdAt: '2026-08-30T11:40:00Z',
    resolvedAt: '2026-08-31T09:00:00Z',
  },
];

export const INITIAL_SUGGESTIONS: Suggestion[] = [
  {
    id: 'sug-1',
    ticketNumber: 'MSK-20260902-001',
    message:
      'Sangat bersyukur dengan adanya Rumah Sehat BAZNAS Palu. Usulan kami jika memungkinkan diadakan penyuluhan kesehatan gizi balita berkala di hari Sabtu.',
    reporterName: 'Dimas Prasetyo',
    reporterContact: '0878-1234-5678',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran & Rekam Medis (Lobi Depan)',
    status: 'baru',
    createdAt: '2026-09-02T13:10:00Z',
  },
  {
    id: 'sug-2',
    ticketNumber: 'MSK-20260829-002',
    message:
      'Bisa dibuatkan brosur jadwal poli dokter spesialis atau dokter gigi yang mudah dibawa pulang oleh lansia.',
    reporterName: 'Nurul Hidayah',
    isAnonymous: false,
    locationId: 'qr-3',
    locationLabel: 'Loket Farmasi & Apotek',
    status: 'ditindaklanjuti',
    adminNotes:
      'Desain leaflet jadwal pelayanan sedang dicetak untuk diletakkan di rak informasi lobi depan.',
    createdAt: '2026-08-29T16:45:00Z',
  },
];

export const INITIAL_RATINGS: SatisfactionRating[] = [
  {
    id: 'rat-1',
    sessionId: 'sess-101',
    ticketNumber: 'RTG-20260902-001',
    items: [
      { servicePointId: 'sp-1', servicePointName: 'Waktu Tunggu Pendaftaran', score: 4 },
      { servicePointId: 'sp-2', servicePointName: 'Waktu Tunggu Pemeriksaan', score: 4 },
      { servicePointId: 'sp-3', servicePointName: 'Keramahan Petugas Pendaftaran', score: 5 },
      { servicePointId: 'sp-4', servicePointName: 'Keramahan Dokter/Tenaga Medis', score: 5 },
      { servicePointId: 'sp-5', servicePointName: 'Kejelasan Informasi/Penjelasan', score: 5 },
      { servicePointId: 'sp-6', servicePointName: 'Kebersihan Ruang Tunggu', score: 4 },
      { servicePointId: 'sp-7', servicePointName: 'Kebersihan Ruang Periksa', score: 5 },
      { servicePointId: 'sp-8', servicePointName: 'Kebersihan Toilet', score: 4 },
      { servicePointId: 'sp-9', servicePointName: 'Ketersediaan Obat', score: 5 },
      { servicePointId: 'sp-10', servicePointName: 'Fasilitas Tempat Duduk/Ruang Tunggu', score: 4 },
      { servicePointId: 'sp-11', servicePointName: 'Kemudahan Proses Administrasi', score: 5 },
      { servicePointId: 'sp-12', servicePointName: 'Kenyamanan Parkir', score: 4 },
    ],
    averageScore: 4.5,
    overallComment: 'Dokter dan perawat sangat ramah, pelayanan tulus dan sangat membantu masyarakat.',
    reporterName: 'Eka Saputra',
    isAnonymous: false,
    locationId: 'qr-1',
    locationLabel: 'Meja Pendaftaran & Rekam Medis (Lobi Depan)',
    createdAt: '2026-09-02T15:30:00Z',
  },
  {
    id: 'rat-2',
    sessionId: 'sess-102',
    ticketNumber: 'RTG-20260901-002',
    items: [
      { servicePointId: 'sp-1', servicePointName: 'Waktu Tunggu Pendaftaran', score: 5 },
      { servicePointId: 'sp-2', servicePointName: 'Waktu Tunggu Pemeriksaan', score: 5 },
      { servicePointId: 'sp-3', servicePointName: 'Keramahan Petugas Pendaftaran', score: 5 },
      { servicePointId: 'sp-4', servicePointName: 'Keramahan Dokter/Tenaga Medis', score: 5 },
      { servicePointId: 'sp-5', servicePointName: 'Kejelasan Informasi/Penjelasan', score: 5 },
      { servicePointId: 'sp-6', servicePointName: 'Kebersihan Ruang Tunggu', score: 5 },
      { servicePointId: 'sp-7', servicePointName: 'Kebersihan Ruang Periksa', score: 5 },
      { servicePointId: 'sp-8', servicePointName: 'Kebersihan Toilet', score: 5 },
      { servicePointId: 'sp-9', servicePointName: 'Ketersediaan Obat', score: 5 },
      { servicePointId: 'sp-10', servicePointName: 'Fasilitas Tempat Duduk/Ruang Tunggu', score: 5 },
      { servicePointId: 'sp-11', servicePointName: 'Kemudahan Proses Administrasi', score: 5 },
      { servicePointId: 'sp-12', servicePointName: 'Kenyamanan Parkir', score: 5 },
    ],
    averageScore: 5.0,
    overallComment: 'Klinik bersih, staf sigap membantu orang tua, obat lengkap. Terima kasih BAZNAS.',
    isAnonymous: true,
    locationId: 'qr-2',
    locationLabel: 'Poli Pemeriksaan Dokter',
    createdAt: '2026-09-01T11:20:00Z',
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
