import React, { useState } from 'react';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Building2,
  KeyRound,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { loginAdmin, isSupabaseConfigured } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  redirectTab?: string;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  redirectTab = 'overview',
}) => {
  const { settings, addToast } = useApp();

  const [email, setEmail] = useState('yusufdarwis097@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const supabaseActive = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage('Harap masukkan alamat email.');
      return;
    }

    if (!password) {
      setErrorMessage('Harap masukkan kata sandi.');
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginAdmin(email, password);

      if (!result.success) {
        setErrorMessage(result.error || 'Email atau kata sandi salah.');
        setIsLoading(false);
        return;
      }

      // Success
      addToast({
        type: 'success',
        title: 'Berhasil Masuk',
        message: `Selamat datang kembali, ${result.session?.fullName || 'Administrator'}.`,
      });

      onLoginSuccess();
    } catch (err: any) {
      setErrorMessage('Terjadi kendala saat memproses login. Silakan coba kembali.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToPublic = () => {
    window.history.replaceState(null, '', '/');
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex flex-col justify-center items-center p-4 sm:p-6 text-white relative">
      {/* Subtle background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Back button */}
      <button
        onClick={handleBackToPublic}
        className="absolute top-6 left-6 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 text-slate-200 text-xs font-semibold backdrop-blur-md border border-white/10 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Halaman Pengunjung</span>
      </button>

      {/* Main card */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo & Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-xl mb-4">
            <BrandLogo size="md" showText={false} />
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">
            Portal Administrator
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {settings.businessName || 'Rumah Sehat BAZNAS Palu'}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Zona Akses Terproteksi &amp; Terenkripsi</span>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white text-slate-900 rounded-3xl shadow-2xl border border-white/20 p-6 sm:p-8 backdrop-blur-md">
          <div className="mb-5 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Masuk ke Panel Pengelola</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hanya untuk petugas dan staf resmi yang memiliki hak akses.
            </p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-bold">Gagal Masuk</p>
                <p className="mt-0.5 text-rose-700 leading-snug">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  id="admin-login-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@baznas.or.id"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl text-xs sm:text-sm font-medium transition outline-hidden"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  Kata Sandi
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="admin-login-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl text-xs sm:text-sm font-medium transition outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              id="admin-login-submit-btn"
              disabled={isLoading}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Provider badge */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                {supabaseActive ? 'Supabase Auth' : 'Proteksi Sesi Administrator'}
              </span>
            </span>
            <span className="text-slate-500 font-mono text-[10px]">v2.0 Protected</span>
          </div>
        </div>

        {/* Security warning note */}
        <p className="text-center text-slate-400 text-[11px] mt-4 leading-relaxed">
          Semua aktivitas di dalam panel ini dicatat demi perlindungan data pribadi dan kerahasiaan pasien Rumah Sehat BAZNAS Palu.
        </p>
      </div>
    </div>
  );
};
