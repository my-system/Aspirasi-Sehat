-- ══════════════════════════════════════════════════════════════════════════════
-- SKEMA DATABASE SUPABASE - RUMAH SEHAT BAZNAS PALU (ASPIRASI SEHAT)
-- ══════════════════════════════════════════════════════════════════════════════
-- Petunjuk Penggunaan:
-- 1. Buka dashboard Supabase Anda (https://supabase.com/dashboard)
-- 2. Pilih Project Anda -> Masuk ke menu "SQL Editor" (ikon terminal di sidebar kiri)
-- 3. Klik "New query", tempelkan (paste) seluruh script ini, lalu klik "Run"
-- ══════════════════════════════════════════════════════════════════════════════

-- 1. TABEL KOMPLAIN (COMPLAINTS)
CREATE TABLE IF NOT EXISTS public.complaints (
  id TEXT PRIMARY KEY,
  ticket_number TEXT UNIQUE NOT NULL,
  service_point_id TEXT NOT NULL,
  service_point_name TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  reporter_name TEXT DEFAULT 'Anonim',
  reporter_contact TEXT,
  is_anonymous BOOLEAN DEFAULT true,
  location_id TEXT,
  location_label TEXT,
  status TEXT DEFAULT 'baru' CHECK (status IN ('baru', 'diproses', 'selesai', 'ditolak')),
  urgency TEXT DEFAULT 'normal' CHECK (urgency IN ('normal', 'tinggi', 'kritis')),
  admin_notes TEXT,
  handled_by TEXT,
  handled_by_name TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  resolved_at TIMESTAMPTZ
);

-- Indeks untuk pencarian cepat
CREATE INDEX IF NOT EXISTS idx_complaints_ticket ON public.complaints(ticket_number);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints(created_at DESC);

-- 2. TABEL MASUKAN & SARAN (SUGGESTIONS)
CREATE TABLE IF NOT EXISTS public.suggestions (
  id TEXT PRIMARY KEY,
  ticket_number TEXT NOT NULL,
  message TEXT NOT NULL,
  reporter_name TEXT DEFAULT 'Anonim',
  reporter_contact TEXT,
  is_anonymous BOOLEAN DEFAULT true,
  location_id TEXT,
  location_label TEXT,
  status TEXT DEFAULT 'baru' CHECK (status IN ('baru', 'dibaca', 'ditindaklanjuti')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_suggestions_ticket ON public.suggestions(ticket_number);
CREATE INDEX IF NOT EXISTS idx_suggestions_created_at ON public.suggestions(created_at DESC);

-- 3. TABEL RATING KEPUASAN (RATINGS)
CREATE TABLE IF NOT EXISTS public.ratings (
  id TEXT PRIMARY KEY,
  ticket_number TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  average_score NUMERIC(3, 2) NOT NULL DEFAULT 5.0,
  overall_comment TEXT,
  reporter_name TEXT DEFAULT 'Anonim',
  reporter_contact TEXT,
  is_anonymous BOOLEAN DEFAULT true,
  location_id TEXT,
  location_label TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ratings_created_at ON public.ratings(created_at DESC);

-- ══════════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Agar pasien/pengunjung umum bisa kirim komplain/rating tanpa perlu login,
-- dan admin bisa membaca serta mengelola semua data.
-- ══════════════════════════════════════════════════════════════════════════════

-- Aktifkan RLS
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;

-- Policy: Siapa saja (termasuk anonim dari QR HP) boleh mengirim komplain
CREATE POLICY "Public insert complaints" 
ON public.complaints FOR INSERT 
TO public, anon, authenticated 
WITH CHECK (true);

-- Policy: Siapa saja boleh melihat komplain (untuk lacak status tiket & dashboard admin)
CREATE POLICY "Public select complaints" 
ON public.complaints FOR SELECT 
TO public, anon, authenticated 
USING (true);

-- Policy: Update komplain (admin)
CREATE POLICY "Public update complaints" 
ON public.complaints FOR UPDATE 
TO public, anon, authenticated 
USING (true) 
WITH CHECK (true);

-- Policy: Siapa saja boleh mengirim saran
CREATE POLICY "Public insert suggestions" 
ON public.suggestions FOR INSERT 
TO public, anon, authenticated 
WITH CHECK (true);

-- Policy: Siapa saja boleh membaca saran
CREATE POLICY "Public select suggestions" 
ON public.suggestions FOR SELECT 
TO public, anon, authenticated 
USING (true);

-- Policy: Update saran (admin)
CREATE POLICY "Public update suggestions" 
ON public.suggestions FOR UPDATE 
TO public, anon, authenticated 
USING (true) 
WITH CHECK (true);

-- Policy: Siapa saja boleh mengirim rating
CREATE POLICY "Public insert ratings" 
ON public.ratings FOR INSERT 
TO public, anon, authenticated 
WITH CHECK (true);

-- Policy: Siapa saja boleh membaca rating (untuk metrik kepuasan)
CREATE POLICY "Public select ratings" 
ON public.ratings FOR SELECT 
TO public, anon, authenticated 
USING (true);

-- ══════════════════════════════════════════════════════════════════════════════
-- 4. TABEL POIN LAYANAN (SERVICE POINTS)
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.service_points (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('komplain', 'rating', 'both')),
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  order_index INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.service_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read service_points" 
ON public.service_points FOR SELECT TO public, anon, authenticated USING (true);

CREATE POLICY "Public insert service_points" 
ON public.service_points FOR INSERT TO public, anon, authenticated WITH CHECK (true);

CREATE POLICY "Public update service_points" 
ON public.service_points FOR UPDATE TO public, anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public delete service_points" 
ON public.service_points FOR DELETE TO public, anon, authenticated USING (true);

-- ══════════════════════════════════════════════════════════════════════════════
-- 5. TABEL LOKASI MEJA QR CODE (QR CODES)
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.qr_codes (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  location_note TEXT,
  code TEXT UNIQUE NOT NULL,
  target_url TEXT NOT NULL,
  scan_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read qr_codes" 
ON public.qr_codes FOR SELECT TO public, anon, authenticated USING (true);

CREATE POLICY "Public insert qr_codes" 
ON public.qr_codes FOR INSERT TO public, anon, authenticated WITH CHECK (true);

CREATE POLICY "Public update qr_codes" 
ON public.qr_codes FOR UPDATE TO public, anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Public delete qr_codes" 
ON public.qr_codes FOR DELETE TO public, anon, authenticated USING (true);

-- ══════════════════════════════════════════════════════════════════════════════
-- 6. TABEL PENGATURAN UMUM WEBSITE (APP SETTINGS)
-- ══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.app_settings (
  id TEXT PRIMARY KEY DEFAULT 'general_settings',
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read app_settings" 
ON public.app_settings FOR SELECT TO public, anon, authenticated USING (true);

CREATE POLICY "Public upsert app_settings" 
ON public.app_settings FOR INSERT TO public, anon, authenticated WITH CHECK (true);

CREATE POLICY "Public update app_settings" 
ON public.app_settings FOR UPDATE TO public, anon, authenticated USING (true) WITH CHECK (true);

