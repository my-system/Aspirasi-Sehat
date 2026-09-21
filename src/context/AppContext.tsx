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
import {
  AdminAuthSession,
  getAdminSession,
  isUserAdminAuthenticated,
  logoutAdmin,
  isSupabaseConfigured,
  dbInsertComplaint,
  dbFetchComplaints,
  dbUpdateComplaint,
  dbInsertSuggestion,
  dbFetchSuggestions,
  dbUpdateSuggestion,
  dbInsertRating,
  dbFetchRatings,
  dbFetchServicePoints,
  dbSaveServicePoint,
  dbDeleteServicePoint,
  dbFetchQRCodes,
  dbSaveQRCode,
  dbDeleteQRCode,
  dbRecordQRScan,
  dbFetchSettings,
  dbSaveSettings,
  checkSupabaseTableStatus,
} from '../lib/supabase';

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
  currentPath: string;
  setCurrentPath: (path: string) => void;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: (auth: boolean) => void;
  adminSession: AdminAuthSession | null;
  logout: () => Promise<void>;
  isCloudConnected: boolean;
  isSyncingCloud: boolean;
  cloudTableStatus: { connected: boolean; tablesReady: boolean; error?: string };
  syncDataFromCloud: () => Promise<void>;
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
  }) => Promise<string>;

  submitSuggestion: (data: {
    message: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => Promise<string>;

  submitRating: (data: {
    items: RatingItem[];
    overallComment?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }) => Promise<string>;

  updateComplaint: (
    id: string,
    updates: {
      status?: ComplaintStatus;
      adminNotes?: string;
      handledBy?: string;
      handledByName?: string;
      resolvedAt?: string;
    }
  ) => Promise<void>;

  updateSuggestion: (
    id: string,
    updates: {
      status?: SuggestionStatus;
      adminNotes?: string;
    }
  ) => Promise<void>;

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
  trackingTicket: string;
  setTrackingTicket: (ticket: string) => void;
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
  const [trackingTicket, setTrackingTicket] = useState<string>('');
  const [selectedComplaintDetail, setSelectedComplaintDetail] = useState<Complaint | null>(null);

  // Authentication & Security state
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return getAdminSession() !== null;
  });
  const [adminSession, setAdminSession] = useState<AdminAuthSession | null>(() => {
    return getAdminSession();
  });
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return typeof window !== 'undefined' ? window.location.pathname : '/';
  });

  // Cloud database sync state
  const [isSyncingCloud, setIsSyncingCloud] = useState<boolean>(false);
  const isCloudConnected = isSupabaseConfigured();
  const [cloudTableStatus, setCloudTableStatus] = useState<{
    connected: boolean;
    tablesReady: boolean;
    error?: string;
  }>({ connected: isSupabaseConfigured(), tablesReady: true });

  const syncDataFromCloud = async () => {
    if (!isSupabaseConfigured()) return;
    setIsSyncingCloud(true);
    try {
      const status = await checkSupabaseTableStatus();
      setCloudTableStatus(status);

      if (!status.tablesReady) {
        setIsSyncingCloud(false);
        return;
      }

      const [
        cloudComplaints,
        cloudSuggestions,
        cloudRatings,
        cloudServicePoints,
        cloudQRCodes,
        cloudSettings,
      ] = await Promise.all([
        dbFetchComplaints(),
        dbFetchSuggestions(),
        dbFetchRatings(),
        dbFetchServicePoints(),
        dbFetchQRCodes(),
        dbFetchSettings(),
      ]);

      if (cloudComplaints && cloudComplaints.length > 0) {
        setComplaints((prevLocal) => {
          const cloudMap = new Map(cloudComplaints.map((c) => [c.id, c]));
          const merged = prevLocal.map((local) => {
            const cloud = cloudMap.get(local.id);
            if (!cloud) return local;
            // Jika status lokal baru saja diperbarui di admin ('diproses' / 'selesai')
            // dan cloud masih 'baru', pertahankan update lokal sampai sinkronisasi berikutnya
            if (local.status !== 'baru' && cloud.status === 'baru') {
              return {
                ...cloud,
                status: local.status,
                adminNotes: local.adminNotes ?? cloud.adminNotes,
                handledBy: local.handledBy ?? cloud.handledBy,
                handledByName: local.handledByName ?? cloud.handledByName,
                resolvedAt: local.resolvedAt ?? cloud.resolvedAt,
              };
            }
            return cloud;
          });

          // Tambahkan komplain baru dari cloud yang belum ada di browser ini
          const localIds = new Set(prevLocal.map((c) => c.id));
          const newFromCloud = cloudComplaints.filter((c) => !localIds.has(c.id));
          return [...newFromCloud, ...merged];
        });
      }

      if (cloudSuggestions && cloudSuggestions.length > 0) {
        setSuggestions((prevLocal) => {
          const cloudMap = new Map(cloudSuggestions.map((s) => [s.id, s]));
          const merged = prevLocal.map((local) => {
            const cloud = cloudMap.get(local.id);
            if (!cloud) return local;
            if (local.status !== 'baru' && cloud.status === 'baru') {
              return {
                ...cloud,
                status: local.status,
                adminNotes: local.adminNotes ?? cloud.adminNotes,
              };
            }
            return cloud;
          });
          const localIds = new Set(prevLocal.map((s) => s.id));
          const newFromCloud = cloudSuggestions.filter((s) => !localIds.has(s.id));
          return [...newFromCloud, ...merged];
        });
      }

      if (cloudRatings && cloudRatings.length > 0) {
        setRatings((prevLocal) => {
          const cloudIds = new Set(cloudRatings.map((r) => r.id));
          const localOnly = prevLocal.filter((r) => !cloudIds.has(r.id));
          return [...localOnly, ...cloudRatings];
        });
      }

      if (cloudServicePoints && cloudServicePoints.length > 0) {
        setServicePoints(cloudServicePoints);
      }

      if (cloudQRCodes && cloudQRCodes.length > 0) {
        setQrCodes(cloudQRCodes);
      }

      if (cloudSettings) {
        setSettings((prev) => ({ ...prev, ...cloudSettings }));
      }
    } catch (e) {
      console.warn('Sync from cloud failed', e);
    } finally {
      setIsSyncingCloud(false);
    }
  };

  // Verify session with Supabase or storage on mount and sync cloud data
  useEffect(() => {
    isUserAdminAuthenticated().then((isAuth) => {
      setIsAdminAuthenticated(isAuth);
      if (isAuth) {
        setAdminSession(getAdminSession());
      } else {
        setAdminSession(null);
      }
    });

    if (isSupabaseConfigured()) {
      syncDataFromCloud();
      const interval = setInterval(syncDataFromCloud, 30000);
      return () => clearInterval(interval);
    }
  }, []);

  // Strict URL & Route Protection Guard
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleLocationChange = () => {
      const path = window.location.pathname;
      setCurrentPath(path);

      // 1. If path is /admin/login
      if (path === '/admin/login') {
        if (getAdminSession() !== null) {
          // Already logged in, redirect to /admin overview
          window.history.replaceState(null, '', '/admin');
          setMode('admin');
          setCurrentPath('/admin');
        } else {
          setMode('public');
        }
        return;
      }

      // 2. If path is /admin or /admin/*
      if (path.startsWith('/admin')) {
        const hasSession = getAdminSession() !== null;
        if (!hasSession) {
          // STRICT SECURITY GUARD: unauthorized access to any /admin/* route
          // MUST redirect immediately to /admin/login
          window.history.replaceState(null, '', '/admin/login');
          setMode('public');
          setCurrentPath('/admin/login');
          return;
        }

        // Authenticated admin accessing /admin/*
        setMode('admin');
        const sub = path.replace('/admin', '').replace(/^\//, '');
        const validTabs: AdminTab[] = [
          'overview',
          'komplain',
          'masukan',
          'rating',
          'poin-layanan',
          'qr-generator',
          'laporan',
          'staff',
          'pengaturan',
        ];
        if (validTabs.includes(sub as AdminTab)) {
          setAdminTab(sub as AdminTab);
        }
        return;
      }

      // 3. Public paths: check query params
      const params = new URLSearchParams(window.location.search);
      const locCode = params.get('location');
      if (locCode) {
        const match = qrCodes.find((q) => q.code === locCode || q.id === locCode);
        if (match) {
          setActiveLocation(match);
          recordScan(match.id);
        }
      }

      // Check ?track= ticket parameter for direct WhatsApp/QR status check
      const trackParam = params.get('track');
      if (trackParam) {
        setTrackingTicket(trackParam.trim().toUpperCase());
        setIsTrackingOpen(true);
      }

      // Even if ?admin=true is passed in query string, require authentication!
      const adminParam = params.get('admin');
      if (adminParam === 'true') {
        const hasSession = getAdminSession() !== null;
        if (hasSession) {
          setMode('admin');
          window.history.replaceState(null, '', '/admin');
          setCurrentPath('/admin');
        } else {
          // Redirect to login!
          window.history.replaceState(null, '', '/admin/login');
          setMode('public');
          setCurrentPath('/admin/login');
        }
      }
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, [qrCodes]);

  const logout = async () => {
    await logoutAdmin();
    setIsAdminAuthenticated(false);
    setAdminSession(null);
    setMode('public');
    setCurrentPath('/admin/login');
    window.history.replaceState(null, '', '/admin/login');
  };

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
    if (isSupabaseConfigured()) {
      dbRecordQRScan(qrId);
    }
  };

  const submitComplaint = async (data: {
    servicePointId: string;
    description: string;
    photoUrl?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
    urgency?: 'normal' | 'tinggi' | 'kritis';
  }): Promise<string> => {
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

    // Save and await Supabase Cloud if configured
    let isCloudSaved = true;
    if (isSupabaseConfigured()) {
      isCloudSaved = await dbInsertComplaint(newComplaint);
    }

    if (activeLocation) {
      recordScan(activeLocation.id);
    }

    setLatestSubmission({
      type: 'komplain',
      ticketNumber,
      message: 'Komplain Anda telah terdaftar dan akan segera diperiksa oleh tim pengawas layanan.',
    });
    setPublicPage('terima-kasih');

    if (isSupabaseConfigured() && !isCloudSaved) {
      addToast({
        type: 'warning',
        title: 'Komplain Tersimpan di Perangkat',
        message: `Nomor tiket: ${ticketNumber}. Tersimpan lokal namun gagal sinkron ke cloud.`,
      });
    } else {
      addToast({
        type: 'success',
        title: 'Komplain Berhasil Terkirim',
        message: `Nomor tiket Anda: ${ticketNumber}. Tim kami siap menindaklanjuti.`,
      });
    }

    return ticketNumber;
  };

  const submitSuggestion = async (data: {
    message: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }): Promise<string> => {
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

    let isCloudSaved = true;
    if (isSupabaseConfigured()) {
      isCloudSaved = await dbInsertSuggestion(newSuggestion);
    }

    if (activeLocation) {
      recordScan(activeLocation.id);
    }

    setLatestSubmission({
      type: 'masukan',
      ticketNumber,
      message: 'Saran Anda sangat berharga bagi peningkatan mutu dan kenyamanan fasilitas kami.',
    });
    setPublicPage('terima-kasih');

    if (isSupabaseConfigured() && !isCloudSaved) {
      addToast({
        type: 'warning',
        title: 'Masukan Tersimpan di Perangkat',
        message: 'Masukan Anda tersimpan di perangkat lokal.',
      });
    } else {
      addToast({
        type: 'success',
        title: 'Masukan Diterima',
        message: 'Terima kasih atas saran dan ide perbaikan Anda.',
      });
    }

    return ticketNumber;
  };

  const submitRating = async (data: {
    items: RatingItem[];
    overallComment?: string;
    reporterName?: string;
    reporterContact?: string;
    isAnonymous: boolean;
  }): Promise<string> => {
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
    if (isSupabaseConfigured()) {
      await dbInsertRating(newRating);
    }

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

  const updateComplaint = async (
    id: string,
    updates: {
      status?: ComplaintStatus;
      adminNotes?: string;
      handledBy?: string;
      handledByName?: string;
      resolvedAt?: string;
    }
  ): Promise<void> => {
    let resolvedTimestamp = updates.resolvedAt;
    let fullTarget: Complaint | undefined;

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const isResolved = updates.status === 'selesai' && !c.resolvedAt;
          resolvedTimestamp = isResolved ? new Date().toISOString() : updates.resolvedAt || c.resolvedAt;
          fullTarget = {
            ...c,
            ...updates,
            resolvedAt: resolvedTimestamp,
          };
          return fullTarget;
        }
        return c;
      })
    );

    // Sync update to Supabase Cloud if configured, passing resolvedAt and fullTarget for upsert fallback
    const syncSuccess = await dbUpdateComplaint(
      id,
      { ...updates, resolvedAt: resolvedTimestamp },
      fullTarget
    );

    if (isSupabaseConfigured() && !syncSuccess) {
      addToast({
        type: 'warning',
        title: 'Perubahan Disimpan Lokal',
        message: 'Tindak lanjut disimpan di peramban, namun belum tersinkron ke cloud.',
      });
    } else {
      addToast({
        type: 'info',
        title: 'Status Diperbarui',
        message: 'Tindak lanjut komplain berhasil disimpan permanen ke cloud.',
      });
    }
  };

  const updateSuggestion = async (
    id: string,
    updates: {
      status?: SuggestionStatus;
      adminNotes?: string;
    }
  ): Promise<void> => {
    let fullTarget: Suggestion | undefined;
    setSuggestions((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          fullTarget = { ...s, ...updates };
          return fullTarget;
        }
        return s;
      })
    );
    // Sync update to Supabase Cloud if configured
    const syncSuccess = await dbUpdateSuggestion(id, updates, fullTarget);

    if (isSupabaseConfigured() && !syncSuccess) {
      addToast({
        type: 'warning',
        title: 'Masukan Disimpan Lokal',
        message: 'Status disimpan di peramban, namun belum tersinkron ke cloud.',
      });
    } else {
      addToast({
        type: 'info',
        title: 'Masukan Diperbarui',
        message: 'Status tindak lanjut masukan telah disimpan permanen ke cloud.',
      });
    }
  };

  const addServicePoint = (point: Omit<ServicePoint, 'id' | 'createdAt'>) => {
    const newPoint: ServicePoint = {
      ...point,
      id: 'sp-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setServicePoints((prev) => [...prev, newPoint]);
    if (isSupabaseConfigured()) {
      dbSaveServicePoint(newPoint);
    }
    addToast({
      type: 'success',
      title: 'Poin Layanan Ditambahkan',
      message: `"${point.name}" sekarang aktif di form.`,
    });
  };

  const updateServicePoint = (id: string, updates: Partial<ServicePoint>) => {
    setServicePoints((prev) =>
      prev.map((sp) => {
        if (sp.id === id) {
          const updated = { ...sp, ...updates };
          if (isSupabaseConfigured()) {
            dbSaveServicePoint(updated);
          }
          return updated;
        }
        return sp;
      })
    );
    addToast({
      type: 'info',
      title: 'Poin Layanan Diperbarui',
      message: 'Perubahan poin layanan berhasil disimpan.',
    });
  };

  const deleteServicePoint = (id: string) => {
    setServicePoints((prev) => prev.filter((sp) => sp.id !== id));
    if (isSupabaseConfigured()) {
      dbDeleteServicePoint(id);
    }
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
    if (isSupabaseConfigured()) {
      dbSaveQRCode(newQR);
    }
    addToast({
      type: 'success',
      title: 'QR Code Baru Dibuat',
      message: `Titik "${qr.label}" siap dicetak dan ditempel.`,
    });
  };

  const updateQRCode = (id: string, updates: Partial<QRCodeLocation>) => {
    setQrCodes((prev) =>
      prev.map((q) => {
        if (q.id === id) {
          const updated = { ...q, ...updates };
          if (isSupabaseConfigured()) {
            dbSaveQRCode(updated);
          }
          return updated;
        }
        return q;
      })
    );
    addToast({
      type: 'info',
      title: 'QR Code Diperbarui',
      message: 'Pengaturan QR code berhasil diperbarui.',
    });
  };

  const deleteQRCode = (id: string) => {
    setQrCodes((prev) => prev.filter((q) => q.id !== id));
    if (isSupabaseConfigured()) {
      dbDeleteQRCode(id);
    }
    addToast({
      type: 'warning',
      title: 'QR Code Dihapus',
      message: 'Titik QR code telah dihapus.',
    });
  };

  const updateSettings = (newSettings: Partial<GeneralSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (isSupabaseConfigured()) {
        dbSaveSettings(updated);
      }
      return updated;
    });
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
        currentPath,
        setCurrentPath,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        adminSession,
        logout,
        isCloudConnected,
        isSyncingCloud,
        cloudTableStatus,
        syncDataFromCloud,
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
        trackingTicket,
        setTrackingTicket,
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
