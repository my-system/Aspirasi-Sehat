import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  ToggleLeft,
  ToggleRight,
  HelpCircle,
  ArrowUpDown,
} from 'lucide-react';
import { ServicePoint, ServicePointCategory } from '../../types';

export const ServicePointManager: React.FC = () => {
  const {
    servicePoints,
    addServicePoint,
    updateServicePoint,
    deleteServicePoint,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPoint, setEditingPoint] = useState<ServicePoint | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ServicePointCategory>('both');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const openAddModal = () => {
    setEditingPoint(null);
    setName('');
    setCategory('both');
    setDescription('');
    setIsActive(true);
    setIsAddModalOpen(true);
  };

  const openEditModal = (point: ServicePoint) => {
    setEditingPoint(point);
    setName(point.name);
    setCategory(point.category);
    setDescription(point.description || '');
    setIsActive(point.isActive);
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingPoint) {
      updateServicePoint(editingPoint.id, {
        name: name.trim(),
        category,
        description: description.trim() || undefined,
        isActive,
      });
    } else {
      addServicePoint({
        name: name.trim(),
        category,
        description: description.trim() || undefined,
        isActive,
        orderIndex: servicePoints.length + 1,
      });
    }

    setIsAddModalOpen(false);
  };

  const getCategoryBadge = (cat: ServicePointCategory) => {
    switch (cat) {
      case 'both':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            Komplain &amp; Rating
          </span>
        );
      case 'komplain':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Hanya Form Komplain
          </span>
        );
      case 'rating':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
            Hanya Form Rating
          </span>
        );
    }
  };

  return (
    <div id="service-point-manager" className="space-y-5">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Poin Kenyamanan &amp; Pelayanan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Atur aspek dan kategori layanan yang akan muncul pada formulir komplain maupun form rating bintang pengunjung.
          </p>
        </div>
        <button
          id="btn-add-service-point"
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Poin Baru</span>
        </button>
      </div>

      {/* Service Points Table / Card List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">
            Total Terdaftar: {servicePoints.length} Poin Layanan
          </span>
          <span className="text-[11px] text-slate-400">
            Perubahan otomatis berlaku secara langsung di form publik
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {servicePoints.map((point, idx) => (
            <div
              key={point.id}
              id={`service-point-row-${point.id}`}
              className="p-4.5 hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {point.name}
                    </h4>
                    {getCategoryBadge(point.category)}
                    {point.isActive ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Aktif di Form
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        Dinonaktifkan
                      </span>
                    )}
                  </div>
                  {point.description && (
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {point.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions: Toggle Active, Edit, Delete */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  id={`toggle-active-${point.id}`}
                  onClick={() =>
                    updateServicePoint(point.id, { isActive: !point.isActive })
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                    point.isActive
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  title="Klik untuk ubah status aktif di formulir publik"
                >
                  {point.isActive ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Aktif</span>
                    </>
                  ) : (
                    <>
                      <X className="w-3.5 h-3.5 text-slate-400" />
                      <span>Nonaktif</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  id={`edit-point-${point.id}`}
                  onClick={() => openEditModal(point)}
                  className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 transition"
                  title="Edit Poin"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  id={`delete-point-${point.id}`}
                  onClick={() => {
                    if (
                      confirm(
                        `Yakin ingin menghapus poin "${point.name}" dari sistem?`
                      )
                    ) {
                      deleteServicePoint(point.id);
                    }
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                  title="Hapus Poin"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
            <div className="p-5 border-b border-slate-200 bg-indigo-50/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {editingPoint ? 'Edit Poin Layanan' : 'Tambah Poin Layanan Baru'}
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
                  Nama Poin / Aspek Layanan *
                </label>
                <input
                  type="text"
                  id="input-point-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Waktu Tunggu Pelayanan, Keramahan Staf, dll"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Tampilkan Pada Kategori Form *
                </label>
                <select
                  id="select-point-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ServicePointCategory)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden font-semibold"
                >
                  <option value="both">Keduanya (Muncul di Komplain &amp; Rating)</option>
                  <option value="komplain">Hanya di Pilihan Form Komplain</option>
                  <option value="rating">Hanya di Form Rating Bintang</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Pilih apakah aspek ini bisa dikomplain, diberi bintang, atau keduanya.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Keterangan / Penjelasan Singkat (Opsional)
                </label>
                <textarea
                  id="input-point-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Panduan bagi pengunjung saat mengisi form..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-indigo-600 outline-hidden"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="point-active-checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label
                  htmlFor="point-active-checkbox"
                  className="text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Aktifkan langsung di formulir publik
                </label>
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
                  id="btn-save-service-point"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition"
                >
                  {editingPoint ? 'Simpan Perubahan' : 'Tambahkan Poin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
