export type FeedbackType = 'komplain' | 'masukan' | 'rating';

export type ServicePointCategory = 'komplain' | 'rating' | 'both';

export interface ServicePoint {
  id: string;
  name: string;
  category: ServicePointCategory;
  description?: string;
  isActive: boolean;
  orderIndex: number;
  createdAt: string;
}

export type ComplaintStatus = 'baru' | 'diproses' | 'selesai' | 'ditolak';

export interface Complaint {
  id: string;
  ticketNumber: string; // e.g. "KMP-2026-001"
  servicePointId: string;
  servicePointName: string;
  description: string;
  photoUrl?: string;
  reporterName?: string;
  reporterContact?: string;
  isAnonymous: boolean;
  locationId?: string;
  locationLabel?: string;
  status: ComplaintStatus;
  adminNotes?: string;
  handledBy?: string;
  handledByName?: string;
  createdAt: string;
  resolvedAt?: string;
  urgency?: 'normal' | 'tinggi' | 'kritis';
}

export type SuggestionStatus = 'baru' | 'dibaca' | 'ditindaklanjuti';

export interface Suggestion {
  id: string;
  ticketNumber: string; // e.g. "MSK-2026-001"
  message: string;
  reporterName?: string;
  reporterContact?: string;
  isAnonymous: boolean;
  locationId?: string;
  locationLabel?: string;
  status: SuggestionStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface RatingItem {
  servicePointId: string;
  servicePointName: string;
  score: number; // 1 to 5
}

export interface SatisfactionRating {
  id: string;
  sessionId: string;
  ticketNumber: string;
  items: RatingItem[];
  averageScore: number;
  overallComment?: string;
  reporterName?: string;
  reporterContact?: string;
  isAnonymous: boolean;
  locationId?: string;
  locationLabel?: string;
  createdAt: string;
}

export interface QRCodeLocation {
  id: string;
  label: string; // e.g., "Meja Pendaftaran Utama (Lantai 1)"
  locationNote?: string; // e.g., "Dekat pintu masuk lobi utama"
  code: string; // e.g., "meja-utama"
  targetUrl: string;
  scanCount: number;
  isActive: boolean;
  createdAt: string;
}

export type UserRole = 'admin';

export interface Profile {
  id: string;
  fullName: string;
  role: UserRole;
  email: string;
  username?: string;
  password?: string;
  avatar?: string;
  phone?: string;
}

export interface GeneralSettings {
  businessName: string;
  businessType: string;
  welcomeMessage: string;
  thankYouMessage: string;
  aboutText?: string;
  address: string;
  phoneContact: string;
  notificationEmail?: string;
  notificationWhatsApp?: string;
  operatingHours?: string;
  instagram?: string;
  logoUrl?: string;
  allowAnonymous: boolean;
  enablePhotoUpload: boolean;
}
