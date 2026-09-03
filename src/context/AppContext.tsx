import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Complaint,
  ComplaintStatus,
  FeedbackType,
  GeneralSettings,
  Profile,
  QRCodeLocation,
  RatingItem,
  SatisfactionRating,
  ServicePoint,
  Suggestion,
  SuggestionStatus,
} from '../types';
import {
  getStoredData,
  INITIAL_COMPLAINTS,
  INITIAL_PROFILES,
  INITIAL_QR_CODES,
  INITIAL_RATINGS,
  INITIAL_SERVICE_POINTS,
  INITIAL_SETTINGS,
  INITIAL_SUGGESTIONS,
  resetAllToDefault,
  setStoredData,
  STORAGE_KEYS,
} from '../lib/storage';

export type PublicPage = 'landing' | 'komplain' | 'masukan' | 'rating' | 'terima-kasih';
export type AdminTab =
  | 'overview'
  | 'komplain'
  | 'masukan'
  | 'rating'
  | 'poin-layanan'
  | 'qr-generator'
  | 'laporan'
  | 'staff'
  | 'pengaturan';

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface AppContextType {
  mode: 'public' | 'admin';
  setMode: (mode: 'public' | 'admin') => void;
  publicPage: PublicPage;
  setPublicPage: (page: PublicPage) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  activeLocation: QRCodeLocation | null;
  setActiveLocation: (loc: QRCodeLocation | null) => void;
  servicePoints: ServicePoint[];
  complaints: Complaint[];
  suggestions: Suggestion[];
  ratings: SatisfactionRating[];
  qrCodes: QRCodeLocation[];
  profiles: Profile[];
  activeUser: Profile;
  settings: GeneralSettings;
  latestSubmission: {
    type: FeedbackType;
    ticketNumber: string;
    message?: string;
  } | null;
  setLatestSubmission: (sub: { type: FeedbackType; ticketNumber: string; message?: string } | null) => void;
  toasts: ToastNotification[];
  addToast: (toast: Omit<ToastNotification, 'id'>) => void;
  removeToast: (id: string) => void;

  // Actions
  submitComplaint: (data: {
    servicePointId: string;
    description: string;
    photoUrl?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
    urgency?: 'normal' | 'tinggi' | 'kritis';
  }) => string;

  submitSuggestion: (data: {
    message: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => string;

  submitRating: (data: {
    items: RatingItem[];
    overallComment?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => string;

  updateComplaint: (
    id: string,
    updates: {
      status?: ComplaintStatus;
      adminNotes?: string;
      handledBy?: string;
      handledByName?: string;
      resolvedAt?: string;
    }
  ) => void;

  updateSuggestion: (
    id: string,
    updates: {
      status?: SuggestionStatus;
      adminNotes?: string;
    }
  ) => void;

  addServicePoint: (point: Omit<ServicePoint, 'id' | 'createdAt'>) => void;
  updateServicePoint: (id: string, updates: Partial<ServicePoint>) => void;
  deleteServicePoint: (id: string) => void;

  addQRCode: (qr: Omit<QRCodeLocation, 'id' | 'createdAt' | 'scanCount'>) => void;
  updateQRCode: (id: string, updates: Partial<QRCodeLocation>) => void;
  deleteQRCode: (id: string) => void;
  recordScan: (qrId: string) => void;

  updateSettings: (newSettings: Partial<GeneralSettings>) => void;
  addStaff: (staff: Omit<Profile, 'id'>) => void;
  deleteStaff: (id: string) => void;
  switchActiveUser: (user: Profile) => void;
  resetDemoData: () => void;

  // Public Ticket Tracking Dialog
  isTrackingOpen: boolean;
  setIsTrackingOpen: (open: boolean) => void;
  selectedComplaintDetail: Complaint | null;
  setSelectedComplaintDetail: (c: Complaint | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<'public' | 'admin'>('public');
  const [publicPage, setPublicPage] = useState<PublicPage>('landing');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');

  const [servicePoints, setServicePoints] = useState<ServicePoint[]>(() =>
    getStoredData(STORAGE_KEYS.SERVICE_POINTS, INITIAL_SERVICE_POINTS)
  );
  const [complaints, setComplaints] = useState<Complaint[]>(() =>
    getStoredData(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS)
  );
  const [suggestions, setSuggestions] = useState<Suggestion[]>(() =>
    getStoredData(STORAGE_KEYS.SUGGESTIONS, INITIAL_SUGGESTIONS)
  );
  const [ratings, setRatings] = useState<SatisfactionRating[]>(() =>
    getStoredData(STORAGE_KEYS.RATINGS, INITIAL_RATINGS)
  );
  const [qrCodes, setQrCodes] = useState<QRCodeLocation[]>(() =>
    getStoredData(STORAGE_KEYS.QR_CODES, INITIAL_QR_CODES)
  );
  const [profiles, setProfiles] = useState<Profile[]>(() =>
    getStoredData(STORAGE_KEYS.PROFILES, INITIAL_PROFILES)
  );
  const [activeUser, setActiveUser] = useState<Profile>(() =>
    getStoredData(STORAGE_KEYS.ACTIVE_USER, INITIAL_PROFILES[0])
  );
  const [settings, setSettings] = useState<GeneralSettings>(() =>
    getStoredData(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS)
  );

  const [activeLocation, setActiveLocation] = useState<QRCodeLocation | null>(() => {
    const list = getStoredData<QRCodeLocation[]>(STORAGE_KEYS.QR_CODES, INITIAL_QR_CODES);
    return list.length > 0 ? list[0] : null;
  });

  const [latestSubmission, setLatestSubmission] = useState<{
    type: FeedbackType;
    ticketNumber: string;
    message?: string;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [selectedComplaintDetail, setSelectedComplaintDetail] = useState<Complaint | null>(null);

  // Check URL query parameters for ?location=... or ?admin=true
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const locCode = params.get('location');
    if (locCode) {
      const match = qrCodes.find((q) => q.code === locCode || q.id === locCode);
      if (match) {
        setActiveLocation(match);
        // Increment scan count automatically
        recordScan(match.id);
      }
    }
    const adminParam = params.get('admin');
    if (adminParam === 'true') {
      setMode('admin');
    }
  }, []);

  // Sync to storage
  useEffect(() => {
    setStoredData(STORAGE_KEYS.SERVICE_POINTS, servicePoints);
  }, [servicePoints]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.COMPLAINTS, complaints);
  }, [complaints]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.SUGGESTIONS, suggestions);
  }, [suggestions]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.RATINGS, ratings);
  }, [ratings]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.QR_CODES, qrCodes);
  }, [qrCodes]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.PROFILES, profiles);
  }, [profiles]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    setStoredData(STORAGE_KEYS.ACTIVE_USER, activeUser);
  }, [activeUser]);

  const addToast = (toast: Omit<ToastNotification, 'id'>) => {
    const id = 't-' + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const generateTicket = (prefix: string) => {
    const now = new Date();
    const dateStr =
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    const random = Math.floor(100 + Math.random() * 900);
    return `${prefix}-${dateStr}-${random}`;
  };

  const recordScan = (qrId: string) => {
    setQrCodes((prev) =>
      prev.map((q) => (q.id === qrId ? { ...q, scanCount: q.scanCount + 1 } : q))
    );
  };

  const submitComplaint = (data: {
    servicePointId: string;
    description: string;
    photoUrl?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
    urgency?: 'normal' | 'tinggi' | 'kritis';
  }) => {
    const ticketNumber = generateTicket('KMP');
    const point = servicePoints.find((sp) => sp.id === data.servicePointId);
    const pointName = point ? point.name : 'Layanan Umum';

    const newComplaint: Complaint = {
      id: 'cmp-' + Date.now(),
      ticketNumber,
      servicePointId: data.servicePointId,
      servicePointName: pointName,
      description: data.description,
      photoUrl: data.photoUrl,
      reporterName: data.isAnonymous ? 'Anonim' : data.reporterName || 'Anonim',
      reporterContact: data.isAnonymous ? undefined : data.reporterContact,
      isAnonymous: data.isAnonymous,
      locationId: activeLocation?.id,
      locationLabel: activeLocation?.label || 'Meja Pendaftaran Utama',
      status: 'baru',
      urgency: data.urgency || 'normal',
      createdAt: new Date().toISOString(),
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    if (activeLocation) {
      recordScan(activeLocation.id);
    }

    setLatestSubmission({
      type: 'komplain',
      ticketNumber,
      message: 'Komplain Anda telah terdaftar dan akan segera diperiksa oleh tim pengawas layanan.',
    });
    setPublicPage('terima-kasih');

    addToast({
      type: 'success',
      title: 'Komplain Terkirim',
      message: `Nomor tiket Anda: ${ticketNumber}. Tim kami siap menindaklanjuti.`,
    });

    return ticketNumber;
  };

  const submitSuggestion = (data: {
    message: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => {
    const ticketNumber = generateTicket('MSK');
    const newSuggestion: Suggestion = {
      id: 'sug-' + Date.now(),
      ticketNumber,
      message: data.message,
      reporterName: data.isAnonymous ? 'Anonim' : data.reporterName || 'Anonim',
      reporterContact: data.isAnonymous ? undefined : data.reporterContact,
      isAnonymous: data.isAnonymous,
      locationId: activeLocation?.id,
      locationLabel: activeLocation?.label || 'Meja Pendaftaran Utama',
      status: 'baru',
      createdAt: new Date().toISOString(),
    };

    setSuggestions((prev) => [newSuggestion, ...prev]);
    if (activeLocation) {
      recordScan(activeLocation.id);
    }

    setLatestSubmission({
      type: 'masukan',
      ticketNumber,
      message: 'Saran Anda sangat berharga bagi peningkatan mutu dan kenyamanan fasilitas kami.',
    });
    setPublicPage('terima-kasih');

    addToast({
      type: 'success',
      title: 'Masukan Diterima',
      message: 'Terima kasih atas saran dan ide perbaikan Anda.',
    });

    return ticketNumber;
  };

  const submitRating = (data: {
    items: RatingItem[];
    overallComment?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => {
    const ticketNumber = generateTicket('RTG');
    const totalScore = data.items.reduce((acc, item) => acc + item.score, 0);
    const averageScore = Number((totalScore / (data.items.length || 1)).toFixed(2));

    const newRating: SatisfactionRating = {
      id: 'rat-' + Date.now(),
      sessionId: 'sess-' + Math.random().toString(36).substring(2, 9),
      ticketNumber,
      items: data.items,
      averageScore,
      overallComment: data.overallComment,
      reporterName: data.isAnonymous ? 'Anonim' : data.reporterName || 'Anonim',
      reporterContact: data.isAnonymous ? undefined : data.reporterContact,
      isAnonymous: data.isAnonymous,
      locationId: activeLocation?.id,
      locationLabel: activeLocation?.label || 'Meja Pendaftaran Utama',
      createdAt: new Date().toISOString(),
    };

    setRatings((prev) => [newRating, ...prev]);
    if (activeLocation) {
      recordScan(activeLocation.id);
    }

    setLatestSubmission({
      type: 'rating',
      ticketNumber,
      message: 'Terima kasih atas penilaian Anda terhadap layanan dan fasilitas kami.',
    });
    setPublicPage('terima-kasih');

    addToast({
      type: 'success',
      title: 'Penilaian Berhasil Dikirim',
      message: `Skor kepuasan: ${averageScore} / 5 bintang.`,
    });

    return ticketNumber;
  };

  const updateComplaint = (
    id: string,
    updates: {
      status?: ComplaintStatus;
      adminNotes?: string;
      handledBy?: string;
      handledByName?: string;
      resolvedAt?: string;
    }
  ) => {
    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const isResolved = updates.status === 'selesai' && !c.resolvedAt;
          return {
            ...c,
            ...updates,
            resolvedAt: isResolved ? new Date().toISOString() : updates.resolvedAt || c.resolvedAt,
          };
        }
        return c;
      })
    );
    addToast({
      type: 'info',
      title: 'Status Diperbarui',
      message: 'Tindak lanjut komplain berhasil disimpan.',
    });
  };

  const updateSuggestion = (
    id: string,
    updates: {
      status?: SuggestionStatus;
      adminNotes?: string;
    }
  ) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    addToast({
      type: 'info',
      title: 'Masukan Diperbarui',
      message: 'Status tindak lanjut masukan telah diperbarui.',
    });
  };

  const addServicePoint = (point: Omit<ServicePoint, 'id' | 'createdAt'>) => {
    const newPoint: ServicePoint = {
      ...point,
      id: 'sp-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setServicePoints((prev) => [...prev, newPoint]);
    addToast({
      type: 'success',
      title: 'Poin Layanan Ditambahkan',
      message: `"${point.name}" sekarang aktif di form.`,
    });
  };

  const updateServicePoint = (id: string, updates: Partial<ServicePoint>) => {
    setServicePoints((prev) =>
      prev.map((sp) => (sp.id === id ? { ...sp, ...updates } : sp))
    );
    addToast({
      type: 'info',
      title: 'Poin Layanan Diperbarui',
      message: 'Perubahan poin layanan berhasil disimpan.',
    });
  };

  const deleteServicePoint = (id: string) => {
    setServicePoints((prev) => prev.filter((sp) => sp.id !== id));
    addToast({
      type: 'warning',
      title: 'Poin Layanan Dihapus',
      message: 'Poin layanan tidak lagi muncul di formulir.',
    });
  };

  const addQRCode = (qr: Omit<QRCodeLocation, 'id' | 'createdAt' | 'scanCount'>) => {
    const newQR: QRCodeLocation = {
      ...qr,
      id: 'qr-' + Date.now(),
      scanCount: 0,
      createdAt: new Date().toISOString(),
    };
    setQrCodes((prev) => [...prev, newQR]);
    addToast({
      type: 'success',
      title: 'QR Code Baru Dibuat',
      message: `Titik "${qr.label}" siap dicetak dan ditempel.`,
    });
  };

  const updateQRCode = (id: string, updates: Partial<QRCodeLocation>) => {
    setQrCodes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
    addToast({
      type: 'info',
      title: 'QR Code Diperbarui',
      message: 'Pengaturan QR code berhasil diperbarui.',
    });
  };

  const deleteQRCode = (id: string) => {
    setQrCodes((prev) => prev.filter((q) => q.id !== id));
    addToast({
      type: 'warning',
      title: 'QR Code Dihapus',
      message: 'Titik QR code telah dihapus.',
    });
  };

  const updateSettings = (newSettings: Partial<GeneralSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addToast({
      type: 'success',
      title: 'Pengaturan Disimpan',
      message: 'Informasi bisnis dan pesan telah diperbarui.',
    });
  };

  const addStaff = (staff: Omit<Profile, 'id'>) => {
    const newStaff: Profile = {
      ...staff,
      id: 'usr-' + Date.now(),
    };
    setProfiles((prev) => [...prev, newStaff]);
    addToast({
      type: 'success',
      title: 'Staff Ditambahkan',
      message: `${staff.fullName} telah ditambahkan ke sistem.`,
    });
  };

  const deleteStaff = (id: string) => {
    if (profiles.length <= 1) {
      addToast({
        type: 'error',
        title: 'Gagal Menghapus',
        message: 'Minimal harus ada 1 pengguna pengelola.',
      });
      return;
    }
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    addToast({
      type: 'warning',
      title: 'Staff Dihapus',
      message: 'Akun staff telah dinonaktifkan.',
    });
  };

  const switchActiveUser = (user: Profile) => {
    setActiveUser(user);
    addToast({
      type: 'info',
      title: 'Beralih Akun',
      message: `Masuk sebagai ${user.fullName} (${user.role === 'admin' ? 'Administrator' : user.role})`,
    });
  };

  const resetDemoData = () => {
    resetAllToDefault();
    setServicePoints(INITIAL_SERVICE_POINTS);
    setComplaints(INITIAL_COMPLAINTS);
    setSuggestions(INITIAL_SUGGESTIONS);
    setRatings(INITIAL_RATINGS);
    setQrCodes(INITIAL_QR_CODES);
    setProfiles(INITIAL_PROFILES);
    setActiveUser(INITIAL_PROFILES[0]);
    setSettings(INITIAL_SETTINGS);
    setActiveLocation(INITIAL_QR_CODES[0]);
    addToast({
      type: 'info',
      title: 'Data Direset',
      message: 'Data simulasi telah dikembalikan ke kondisi awal pabrik.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        publicPage,
        setPublicPage,
        adminTab,
        setAdminTab,
        activeLocation,
        setActiveLocation,
        servicePoints,
        complaints,
        suggestions,
        ratings,
        qrCodes,
        profiles,
        activeUser,
        settings,
        latestSubmission,
        setLatestSubmission,
        toasts,
        addToast,
        removeToast,
        submitComplaint,
        submitSuggestion,
        submitRating,
        updateComplaint,
        updateSuggestion,
        addServicePoint,
        updateServicePoint,
        deleteServicePoint,
        addQRCode,
        updateQRCode,
        deleteQRCode,
        recordScan,
        updateSettings,
        addStaff,
        deleteStaff,
        switchActiveUser,
        resetDemoData,
        isTrackingOpen,
        setIsTrackingOpen,
        selectedComplaintDetail,
        setSelectedComplaintDetail,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
