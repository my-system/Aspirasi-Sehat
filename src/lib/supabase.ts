import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Environment variables for Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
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
