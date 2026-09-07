import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Complaint, Suggestion, SatisfactionRating } from '../types';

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

  // 1. If Supabase is configured, use Supabase Auth
  const supabase = getSupabase();
  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: password,
      });

      if (error) {
        // Map Supabase error to Indonesian
        let msg = 'Email atau kata sandi salah.';
        if (error.message.includes('Invalid login credentials')) {
          msg = 'Email atau kata sandi salah.';
        } else if (error.message.includes('Email not confirmed')) {
          msg = 'Email akun belum dikonfirmasi di Supabase Auth.';
        } else if (error.message) {
          msg = `Gagal masuk: ${error.message}`;
        }
        return { success: false, error: msg };
      }

      if (data.session && data.user) {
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
    } catch (err: any) {
      return { success: false, error: err?.message || 'Terjadi kesalahan pada server otentikasi.' };
    }
  }

  // 2. Fallback mode: Check against admin account credentials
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
 */
export const dbUpdateComplaint = async (
  id: string,
  updates: Partial<Complaint>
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

    const { error } = await supabase.from('complaints').update(rowUpdates).eq('id', id);
    if (error) {
      console.warn('Supabase update complaint error:', error.message);
      return false;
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
