import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Users, Plus, Trash2, Shield, Mail, Phone, X, KeyRound, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../../types';

export const StaffManager: React.FC = () => {
  const { profiles, addStaff, deleteStaff, activeUser, switchActiveUser } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role] = useState<UserRole>('admin');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;

    addStaff({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      role: 'admin',
    });

    setIsAddModalOpen(false);
    setFullName('');
    setEmail('');
    setPhone('');
  };

  return (
    <div id="staff-manager-page" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Manajemen Akun Administrator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola akun administrator dengan hak akses penuh untuk seluruh modul pengaduan, masukan, titik layanan, dan pengaturan.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Administrator Baru</span>
        </button>
      </div>

      {/* Supabase Auth Security Reminder Banner */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-300">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                Otentikasi &amp; Kata Sandi Supabase Auth
              </h4>
              <span className="text-[10px] font-bold bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                Penting
              </span>
            </div>
            <p className="text-xs text-amber-800/90 mt-1 leading-relaxed">
              Kata sandi untuk akun <span className="font-semibold text-amber-950 font-mono">yusufdarwis097@gmail.com</span> tidak disimpan dalam kode/git demi keamanan. Silakan atur atau reset kata sandi langsung melalui <strong>Dashboard Supabase &gt; Authentication &gt; Users</strong> atau melalui tautan undangan email.
            </p>
          </div>
        </div>
      </div>

      {/* Admin List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar Administrator Terdaftar ({profiles.length})
          </span>
          <span className="text-xs text-slate-500">
            Peran disederhanakan ke Administrator tunggal
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {profiles.map((p) => {
            const isCurrentUser = activeUser.id === p.id;
            return (
              <div
                key={p.id}
                id={`staff-item-${p.id}`}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                    {p.fullName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">
                        {p.fullName}
                      </h4>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                        Administrator
                      </span>
                      {isCurrentUser && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Aktif</span>
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span className="font-mono">{p.email}</span>
                      </span>
                      {p.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {p.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {!isCurrentUser && (
                    <button
                      type="button"
                      onClick={() => switchActiveUser(p)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 text-xs font-semibold transition"
                    >
                      Beralih ke Akun Ini
                    </button>
                  )}

                  {profiles.length > 1 && !isCurrentUser && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Hapus administrator ${p.fullName}?`)) {
                          deleteStaff(p.id);
                        }
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                      title="Hapus Administrator"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Tambah Akun Administrator Baru
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Lengkap &amp; Jabatan *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Yusuf Darwis"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Alamat Email Supabase Auth *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden text-sm"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Email ini akan digunakan untuk login melalui Supabase Auth.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nomor WhatsApp / HP
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+62 812-xxxx-xxxx"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Wewenang Hak Akses
                </label>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800">Administrator (Akses Penuh)</p>
                    <p className="text-[10px] text-slate-500">
                      Memiliki wewenang mengelola komplain, masukan, QR code, dan konfigurasi.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition"
                >
                  Simpan Administrator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
