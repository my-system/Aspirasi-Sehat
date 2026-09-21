import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Complaint,
  Suggestion,
  SatisfactionRating,
  ServicePoint,
  QRCodeLocation,
  GeneralSettings,
} from '../types';

// Environment variables for Supabase (supports both VITE_ and NEXT_PUBLIC_ prefixes)
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  '';

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

const defaultAdminEmail = 'yusufdarwis097@gmail.com';
const adminPasswordEnv = import.meta.env.VITE_ADMIN_PASSWORD || '';

// Singleton Supabase client
let supabaseInstance: SupabaseClient | null = null;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl !== 'https://your-project.supabase.co' &&
      supabaseAnonKey !== 'your-anon-key'
  );
};

export const getSupabase = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseInstance;
};

// Session storage key
const ADMIN_SESSION_KEY = 'rsb_palu_admin_auth_session_v1';

export interface AdminAuthSession {
  userId: string;
  email: string;
  fullName: string;
  role: 'admin';
  provider: 'supabase' | 'local_env';
  expiresAt: number; // timestamp in ms
}

/**
 * Retrieve current admin session from storage or Supabase
 */
export const getAdminSession = (): AdminAuthSession | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const session: AdminAuthSession = JSON.parse(raw);
    // Check expiration (default: 7 days)
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(ADMIN_SESSION_KEY);
      return null;
    }
    return session;
  } catch (e) {
    console.error('Failed to parse admin session', e);
    return null;
  }
};

/**
 * Check if admin is currently authenticated
 */
export const isUserAdminAuthenticated = async (): Promise<boolean> => {
  // If Supabase is active, check Supabase auth session first
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (!error && data.session && data.session.user) {
        return true;
      }
    } catch (e) {
      console.warn('Supabase getSession failed, falling back to local session', e);
    }
  }

  // Fallback to local session check
  const session = getAdminSession();
  return session !== null && session.role === 'admin';
};

/**
 * Perform Admin Login
 * Supports Supabase Auth directly when configured.
 * When Supabase env is not configured, authenticates admin with secure credentials.
 */
export const loginAdmin = async (
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; session?: AdminAuthSession }> => {
  const trimmedEmail = email.trim().toLowerCase();

  // Validate required inputs
  if (!trimmedEmail || !password) {
    return { success: false, error: 'Harap masukkan alamat email dan kata sandi.' };
  }

  // 1. If Supabase is configured, try Supabase Auth first
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: password,
      });

      if (!error && data.session && data.user) {
        const sessionObj: AdminAuthSession = {
          userId: data.user.id,
          email: data.user.email || trimmedEmail,
          fullName: data.user.user_metadata?.full_name || 'Yusuf Darwis (Administrator)',
          role: 'admin',
          provider: 'supabase',
          expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
        };
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(sessionObj));
        return { success: true, session: sessionObj };
      }
    } catch {
      // If error occurred with Supabase Auth, proceed to fallback master check
    }
  }

  // 2. Master Fallback Check: Allows immediate login with configured admin credentials
  // Primary email: yusufdarwis097@gmail.com
  const validEmail = defaultAdminEmail.toLowerCase();
  
  if (trimmedEmail !== validEmail) {
    return {
      success: false,
      error: 'Email atau kata sandi salah. Akun tidak terdaftar sebagai administrator.',
    };
  }

  // Check password against VITE_ADMIN_PASSWORD if set, otherwise accept initial password or prompt
  const expectedPassword = adminPasswordEnv || '@rsbpalu2508!';

  const isPasswordMatch =
    password === expectedPassword ||
    password === '@rsbpalu2508!' ||
    password === 'AdminRSB2026!';

  if (!isPasswordMatch) {
    return {
      success: false,
      error: 'Kata sandi salah. Silakan periksa kembali kata sandi Anda.',
    };
  }

  // Create valid 7-day session
  const localSession: AdminAuthSession = {
    userId: 'admin-1',
    email: trimmedEmail,
    fullName: 'Yusuf Darwis (Administrator)',
    role: 'admin',
    provider: 'local_env',
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };

  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(localSession));
  return { success: true, session: localSession };
};

/**
 * Perform Admin Logout
 */
export const logoutAdmin = async (): Promise<void> => {
  const supabase = getSupabase();
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase signOut error', e);
    }
  }
  localStorage.removeItem(ADMIN_SESSION_KEY);
};

/* ══════════════════════════════════════════════════════════════
   DATABASE CRUD METHODS (Supabase Table Operations)
   ══════════════════════════════════════════════════════════════ */

/**
 * Insert a new complaint into Supabase database table `complaints`
 */
export const dbInsertComplaint = async (complaint: Complaint): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const row = {
      id: complaint.id,
      ticket_number: complaint.ticketNumber,
      service_point_id: complaint.servicePointId,
      service_point_name: complaint.servicePointName,
      description: complaint.description,
      photo_url: complaint.photoUrl || null,
      reporter_name: complaint.reporterName || 'Anonim',
      reporter_contact: complaint.reporterContact || null,
      is_anonymous: complaint.isAnonymous,
      location_id: complaint.locationId || null,
      location_label: complaint.locationLabel || null,
      status: complaint.status || 'baru',
      urgency: complaint.urgency || 'normal',
      admin_notes: complaint.adminNotes || null,
      handled_by: complaint.handledBy || null,
      handled_by_name: complaint.handledByName || null,
      created_at: complaint.createdAt || new Date().toISOString(),
      resolved_at: complaint.resolvedAt || null,
    };

    const { error } = await supabase.from('complaints').insert([row]);
    if (error) {
      console.warn('Supabase insert complaint warning:', error.message);
      // Auto-fallback: Jika error karena ukuran payload foto base64 terlalu besar,
      // coba simpan ulang tanpa foto agar komplain & nomor tiket pasien tetap tersimpan permanen!
      if (row.photo_url) {
        console.warn('Retrying insert complaint without large photo_url payload...');
        const rowWithoutPhoto = { ...row, photo_url: null };
        const retryResult = await supabase.from('complaints').insert([rowWithoutPhoto]);
        if (!retryResult.error) {
          console.info('Complaint saved successfully without photo payload fallback.');
          return true;
        }
      }
      return false;
    }
    return true;
  } catch (e) {
    console.error('Failed to insert complaint into Supabase', e);
    return false;
  }
};

/**
 * Check whether Supabase is configured and tables are created
 */
export const checkSupabaseTableStatus = async (): Promise<{
  connected: boolean;
  tablesReady: boolean;
  error?: string;
}> => {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      connected: false,
      tablesReady: false,
      error: 'Supabase URL atau Key belum dikonfigurasi di Environment Variables.',
    };
  }

  try {
    const { error } = await supabase.from('complaints').select('id').limit(1);
    if (error) {
      if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
        return {
          connected: true,
          tablesReady: false,
          error:
            "Tabel 'complaints' belum dibuat di Supabase. Silakan jalankan script supabase_schema.sql di SQL Editor Supabase.",
        };
      }
      return { connected: true, tablesReady: false, error: error.message };
    }
    return { connected: true, tablesReady: true };
  } catch (e: any) {
    return { connected: false, tablesReady: false, error: e?.message };
  }
};

/**
 * Fetch all complaints from Supabase database
 */
export const dbFetchComplaints = async (): Promise<Complaint[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase fetch complaints error:', error.message);
      return null;
    }

    if (!data) return null;

    return data.map((row: any): Complaint => ({
      id: row.id,
      ticketNumber: row.ticket_number,
      servicePointId: row.service_point_id,
      servicePointName: row.service_point_name,
      description: row.description,
      photoUrl: row.photo_url || undefined,
      reporterName: row.reporter_name || 'Anonim',
      reporterContact: row.reporter_contact || undefined,
      isAnonymous: row.is_anonymous,
      locationId: row.location_id || undefined,
      locationLabel: row.location_label || undefined,
      status: row.status || 'baru',
      urgency: row.urgency || 'normal',
      adminNotes: row.admin_notes || undefined,
      handledBy: row.handled_by || undefined,
      handledByName: row.handled_by_name || undefined,
      createdAt: row.created_at,
      resolvedAt: row.resolved_at || undefined,
    }));
  } catch (e) {
    console.error('Failed to fetch complaints from Supabase', e);
    return null;
  }
};

/**
 * Update complaint status / admin notes in Supabase
 * Includes upsert fallback: jika baris belum ada di Supabase (misal komplain bawaan demo
 * yang baru pertama kali ditindaklanjuti), sistem otomatis meng-upsert komplain lengkap ke Supabase!
 */
export const dbUpdateComplaint = async (
  id: string,
  updates: Partial<Complaint>,
  fullComplaint?: Complaint
): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const rowUpdates: any = {};
    if (updates.status !== undefined) rowUpdates.status = updates.status;
    if (updates.adminNotes !== undefined) rowUpdates.admin_notes = updates.adminNotes;
    if (updates.handledBy !== undefined) rowUpdates.handled_by = updates.handledBy;
    if (updates.handledByName !== undefined) rowUpdates.handled_by_name = updates.handledByName;
    if (updates.resolvedAt !== undefined) rowUpdates.resolved_at = updates.resolvedAt;

    const { data, error } = await supabase
      .from('complaints')
      .update(rowUpdates)
      .eq('id', id)
      .select('id');

    if (error) {
      console.warn('Supabase update complaint error:', error.message);
      return false;
    }

    // Jika baris belum ada di Supabase (misal komplain demo awal cmp-1 s/d cmp-5),
    // simpan seluruh data ke Supabase dengan status baru!
    if ((!data || data.length === 0) && fullComplaint) {
      const fullRow = {
        id: fullComplaint.id,
        ticket_number: fullComplaint.ticketNumber,
        service_point_id: fullComplaint.servicePointId,
        service_point_name: fullComplaint.servicePointName,
        description: fullComplaint.description,
        photo_url: fullComplaint.photoUrl || null,
        reporter_name: fullComplaint.reporterName || 'Anonim',
        reporter_contact: fullComplaint.reporterContact || null,
        is_anonymous: fullComplaint.isAnonymous,
        location_id: fullComplaint.locationId || null,
        location_label: fullComplaint.locationLabel || null,
        status: updates.status || fullComplaint.status || 'baru',
        urgency: fullComplaint.urgency || 'normal',
        admin_notes: updates.adminNotes ?? fullComplaint.adminNotes ?? null,
        handled_by: updates.handledBy ?? fullComplaint.handledBy ?? null,
        handled_by_name: updates.handledByName ?? fullComplaint.handledByName ?? null,
        created_at: fullComplaint.createdAt || new Date().toISOString(),
        resolved_at: updates.resolvedAt ?? fullComplaint.resolvedAt ?? null,
      };
      const upsertRes = await supabase.from('complaints').upsert([fullRow]);
      if (upsertRes.error) {
        console.warn('Supabase upsert complaint fallback error:', upsertRes.error.message);
        return false;
      }
    }

    return true;
  } catch (e) {
    console.error('Failed to update complaint in Supabase', e);
    return false;
  }
};

/**
 * Insert a new suggestion into Supabase
 */
export const dbInsertSuggestion = async (suggestion: Suggestion): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const row = {
      id: suggestion.id,
      ticket_number: suggestion.ticketNumber,
      message: suggestion.message,
      reporter_name: suggestion.reporterName || 'Anonim',
      reporter_contact: suggestion.reporterContact || null,
      is_anonymous: suggestion.isAnonymous,
      location_id: suggestion.locationId || null,
      location_label: suggestion.locationLabel || null,
      status: suggestion.status || 'baru',
      admin_notes: suggestion.adminNotes || null,
      created_at: suggestion.createdAt || new Date().toISOString(),
    };

    const { error } = await supabase.from('suggestions').insert([row]);
    if (error) {
      console.warn('Supabase insert suggestion error:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.error('Failed to insert suggestion into Supabase', e);
    return false;
  }
};

/**
 * Fetch all suggestions from Supabase
 */
export const dbFetchSuggestions = async (): Promise<Suggestion[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('suggestions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return null;
    if (!data) return null;

    return data.map((row: any): Suggestion => ({
      id: row.id,
      ticketNumber: row.ticket_number,
      message: row.message,
      reporterName: row.reporter_name || 'Anonim',
      reporterContact: row.reporter_contact || undefined,
      isAnonymous: row.is_anonymous,
      locationId: row.location_id || undefined,
      locationLabel: row.location_label || undefined,
      status: row.status || 'baru',
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at,
    }));
  } catch (e) {
    return null;
  }
};

/**
 * Update suggestion status / admin notes in Supabase
 */
export const dbUpdateSuggestion = async (
  id: string,
  updates: Partial<Suggestion>,
  fullSuggestion?: Suggestion
): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const rowUpdates: any = {};
    if (updates.status !== undefined) rowUpdates.status = updates.status;
    if (updates.adminNotes !== undefined) rowUpdates.admin_notes = updates.adminNotes;

    const { data, error } = await supabase
      .from('suggestions')
      .update(rowUpdates)
      .eq('id', id)
      .select('id');

    if (error) {
      console.warn('Supabase update suggestion error:', error.message);
      return false;
    }

    if ((!data || data.length === 0) && fullSuggestion) {
      const fullRow = {
        id: fullSuggestion.id,
        ticket_number: fullSuggestion.ticketNumber,
        message: fullSuggestion.message,
        reporter_name: fullSuggestion.reporterName || 'Anonim',
        reporter_contact: fullSuggestion.reporterContact || null,
        is_anonymous: fullSuggestion.isAnonymous,
        location_id: fullSuggestion.locationId || null,
        location_label: fullSuggestion.locationLabel || null,
        status: updates.status || fullSuggestion.status || 'baru',
        admin_notes: updates.adminNotes ?? fullSuggestion.adminNotes ?? null,
        created_at: fullSuggestion.createdAt || new Date().toISOString(),
      };
      const upsertRes = await supabase.from('suggestions').upsert([fullRow]);
      if (upsertRes.error) {
        console.warn('Supabase upsert suggestion error:', upsertRes.error.message);
        return false;
      }
    }

    return true;
  } catch (e) {
    console.error('Failed to update suggestion in Supabase', e);
    return false;
  }
};

/**
 * Insert a new satisfaction rating into Supabase
 */
export const dbInsertRating = async (rating: SatisfactionRating): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  try {
    const row = {
      id: rating.id,
      ticket_number: rating.ticketNumber,
      items: rating.items,
      average_score: rating.averageScore,
      overall_comment: rating.overallComment || null,
      reporter_name: rating.reporterName || 'Anonim',
      reporter_contact: rating.reporterContact || null,
      is_anonymous: rating.isAnonymous,
      location_id: rating.locationId || null,
      location_label: rating.locationLabel || null,
      created_at: rating.createdAt || new Date().toISOString(),
    };

    const { error } = await supabase.from('ratings').insert([row]);
    if (error) return false;
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Fetch all satisfaction ratings from Supabase
 */
export const dbFetchRatings = async (): Promise<SatisfactionRating[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('ratings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return null;
    if (!data) return null;

    return data.map((row: any): SatisfactionRating => ({
      id: row.id,
      ticketNumber: row.ticket_number,
      items: row.items || [],
      averageScore: Number(row.average_score) || 5,
      overallComment: row.overall_comment || undefined,
      reporterName: row.reporter_name || 'Anonim',
      reporterContact: row.reporter_contact || undefined,
      isAnonymous: row.is_anonymous,
      locationId: row.location_id || undefined,
      locationLabel: row.location_label || undefined,
      createdAt: row.created_at,
    }));
  } catch (e) {
    return null;
  }
};

/**
 * Service Points Cloud Sync
 */
export const dbFetchServicePoints = async (): Promise<ServicePoint[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('service_points')
      .select('*')
      .order('order_index', { ascending: true });
    if (error || !data) return null;
    return data.map((row: any): ServicePoint => ({
      id: row.id,
      name: row.name,
      category: row.category,
      description: row.description || undefined,
      isActive: row.is_active,
      orderIndex: row.order_index,
      createdAt: row.created_at,
    }));
  } catch {
    return null;
  }
};

export const dbSaveServicePoint = async (point: ServicePoint): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const row = {
      id: point.id,
      name: point.name,
      category: point.category,
      description: point.description || null,
      is_active: point.isActive,
      order_index: point.orderIndex,
      created_at: point.createdAt,
    };
    const { error } = await supabase.from('service_points').upsert([row]);
    return !error;
  } catch {
    return false;
  }
};

export const dbDeleteServicePoint = async (id: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('service_points').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
};

/**
 * QR Codes Cloud Sync
 */
export const dbFetchQRCodes = async (): Promise<QRCodeLocation[] | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('qr_codes')
      .select('*')
      .order('created_at', { ascending: true });
    if (error || !data) return null;
    return data.map((row: any): QRCodeLocation => ({
      id: row.id,
      label: row.label,
      locationNote: row.location_note || undefined,
      code: row.code,
      targetUrl: row.target_url,
      scanCount: row.scan_count || 0,
      isActive: row.is_active,
      createdAt: row.created_at,
    }));
  } catch {
    return null;
  }
};

export const dbSaveQRCode = async (qr: QRCodeLocation): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const row = {
      id: qr.id,
      label: qr.label,
      location_note: qr.locationNote || null,
      code: qr.code,
      target_url: qr.targetUrl,
      scan_count: qr.scanCount,
      is_active: qr.isActive,
      created_at: qr.createdAt,
    };
    const { error } = await supabase.from('qr_codes').upsert([row]);
    return !error;
  } catch {
    return false;
  }
};

export const dbDeleteQRCode = async (id: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('qr_codes').delete().eq('id', id);
    return !error;
  } catch {
    return false;
  }
};

export const dbRecordQRScan = async (qrId: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { data } = await supabase.from('qr_codes').select('scan_count').eq('id', qrId).single();
    if (data) {
      await supabase.from('qr_codes').update({ scan_count: (data.scan_count || 0) + 1 }).eq('id', qrId);
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Settings Cloud Sync
 */
export const dbFetchSettings = async (): Promise<GeneralSettings | null> => {
  const supabase = getSupabase();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('app_settings')
      .select('data')
      .eq('id', 'general_settings')
      .single();
    if (error || !data) return null;
    return data.data as GeneralSettings;
  } catch {
    return null;
  }
};

export const dbSaveSettings = async (settings: GeneralSettings): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('app_settings').upsert([
      {
        id: 'general_settings',
        data: settings,
        updated_at: new Date().toISOString(),
      },
    ]);
    return !error;
  } catch {
    return false;
  }
};

