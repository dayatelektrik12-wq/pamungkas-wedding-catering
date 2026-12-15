import React, { useState } from 'react';
import {
  Crown,
  Image as ImageIcon,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { useCatering } from '../../context/CateringContext';
import { PRESET_FOOD_IMAGES } from '../../data/initialData';
import type {
  BuffetPackage,
  DecorAddon,
  FoodStall,
  StallCategory,
} from '../../types/catering';
import { formatRupiah } from '../../utils/format';

type CrudSubTab = 'packages' | 'stalls' | 'decor';

export const MenuCrudTab: React.FC = () => {
  const {
    packages,
    stalls,
    decorAddons,
    savePackage,
    deletePackage,
    saveStall,
    deleteStall,
    saveDecorAddon,
    deleteDecorAddon,
  } = useCatering();

  const [subTab, setSubTab] = useState<CrudSubTab>('packages');

  // Modals state
  const [editingPkg, setEditingPkg] = useState<BuffetPackage | null>(null);
  const [editingStall, setEditingStall] = useState<FoodStall | null>(null);
  const [editingDecor, setEditingDecor] = useState<DecorAddon | null>(null);

  const handleFileToDataUrl = (
    file: File | undefined,
    onLoad: (dataUrl: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const openNewPackage = () => {
    setEditingPkg({
      id: `pkg-${Date.now()}`,
      tier: 'Diamond',
      name: 'Diamond Royal Custom',
      tagline: 'Paket jamuan eksklusif yang dapat disesuaikan sepenuhnya.',
      pricePerPax: 295000,
      minPax: 500,
      image: './images/buffet-platinum.jpg',
      featured: false,
      highlights: [
        '15 Varian Menu Fine-Dining',
        'Live Carving & Patisserie Tower',
        'Gratis Private Food Tasting (10 Orang)',
      ],
      menu: {
        appetizer: ['Smoked Salmon Salad', 'Creamy Truffle Mushroom Soup'],
        mainCourse: [
          'Nasi Putih Pandan Wangi & Butter Rice',
          'Wagyu Beef Blackpepper',
          'Baked Salmon Lemon Butter',
        ],
        dessert: ['French Mini Patisserie', 'Fresh Exotic Fruits'],
        beverages: ['Botanical Mocktail', 'Air Mineral Kaca'],
      },
      ingredients: [
        { name: 'Beras Basmati & Pandan', unit: 'kg', qtyPer100: 15, category: 'Karbohidrat & Pokok' },
        { name: 'Daging Sapi Wagyu / Prime', unit: 'kg', qtyPer100: 14, category: 'Protein & Daging' },
        { name: 'Fillet Salmon Impor', unit: 'kg', qtyPer100: 10, category: 'Protein & Daging' },
      ],
    });
  };

  const openNewStall = () => {
    setEditingStall({
      id: `stall-${Date.now()}`,
      name: '',
      category: 'Nusantara',
      pricePerPortion: 45000,
      minPortion: 100,
      unitLabel: 'porsi',
      description: '',
      image: './images/stall-sate.jpg',
      isPopular: false,
      ingredients: [
        {
          name: 'Bahan Utama Pondokan',
          unit: 'kg',
          qtyPer100: 8,
          category: 'Protein & Daging',
        },
      ],
    });
  };

  const openNewDecor = () => {
    setEditingDecor({
      id: `decor-${Date.now()}`,
      name: '',
      price: 5000000,
      description: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Subtabs */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm md:flex-row md:items-center">
        <div>
          <h2 className="font-serif-luxury text-3xl font-semibold text-[#1B4332]">
            CRUD Menu, Paket & Foto Makanan
          </h2>
          <p className="text-xs text-[#6B665C]">
            Tambah, ubah harga, perbarui daftar menu atau unggah foto baru —
            langsung sinkron ke halaman katalog Client.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'packages', label: `Paket Buffet (${packages.length})`, icon: Crown },
              { key: 'stalls', label: `Menu Pondokan (${stalls.length})`, icon: Utensils },
              { key: 'decor', label: `Dekorasi (${decorAddons.length})`, icon: Sparkles },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = subTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setSubTab(t.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                    : 'border border-[#DDD5C3] bg-[#FAF8F5] text-[#5C584F] hover:border-[#D4AF37]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBTAB 1: PACKAGES */}
      {subTab === 'packages' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openNewPackage}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-sm hover:bg-[#122E22]"
            >
              <Plus className="h-4 w-4 text-[#D4AF37]" />
              <span>Tambah Paket Buffet Baru</span>
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white shadow-sm"
              >
                <div className="relative h-44 bg-[#1B4332]">
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#122E22]/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E8C868]">
                    {pkg.tier}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1 text-lg font-bold text-[#9A7B2C]">
                    {formatRupiah(pkg.pricePerPax)}{' '}
                    <span className="text-xs font-normal text-[#7A7467]">
                      / pax · Min. {pkg.minPax} pax
                    </span>
                  </p>
                  <p className="mt-2 flex-1 text-xs text-[#5C584F]">
                    {pkg.tagline}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#FAF8F5] p-3 text-[11px] text-[#5C584F]">
                    <span>Appetizer: {pkg.menu.appetizer.length} item</span>
                    <span>Main Course: {pkg.menu.mainCourse.length} item</span>
                    <span>Dessert: {pkg.menu.dessert.length} item</span>
                    <span>Beverages: {pkg.menu.beverages.length} item</span>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-[#F0EAE0] pt-4">
                    <button
                      type="button"
                      onClick={() => setEditingPkg({ ...pkg })}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F5] hover:bg-[#122E22]"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#D4AF37]" />
                      <span>Edit Paket & Menu</span>
                    </button>
                    {packages.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Hapus ${pkg.name}`}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Hapus paket "${pkg.name}" dari katalog?`
                            )
                          ) {
                            deletePackage(pkg.id);
                          }
                        }}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: STALLS */}
      {subTab === 'stalls' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openNewStall}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-sm hover:bg-[#122E22]"
            >
              <Plus className="h-4 w-4 text-[#D4AF37]" />
              <span>Tambah Menu Pondokan</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stalls.map((stall) => (
              <div
                key={stall.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-sm"
              >
                <div className="relative h-36 bg-[#1B4332]">
                  <img
                    src={stall.image}
                    alt={stall.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F5]/92 px-2.5 py-0.5 text-[10px] font-bold text-[#1B4332]">
                    {stall.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h4 className="font-serif-luxury text-xl font-semibold text-[#1B4332]">
                    {stall.name}
                  </h4>
                  <p className="mt-1 text-sm font-bold text-[#9A7B2C]">
                    {formatRupiah(stall.pricePerPortion)}{' '}
                    <span className="text-[11px] font-normal text-[#7A7467]">
                      / {stall.unitLabel} · Min. {stall.minPortion}
                    </span>
                  </p>
                  <p className="mt-2 flex-1 line-clamp-2 text-xs text-[#5C584F]">
                    {stall.description}
                  </p>
                  <div className="mt-4 flex gap-2 border-t border-[#F0EAE0] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingStall({ ...stall })}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#1B4332]/25 bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${stall.name}`}
                      onClick={() => {
                        if (window.confirm(`Hapus pondokan "${stall.name}"?`)) {
                          deleteStall(stall.id);
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: DECOR ADD-ONS */}
      {subTab === 'decor' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openNewDecor}
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-sm hover:bg-[#122E22]"
            >
              <Plus className="h-4 w-4 text-[#D4AF37]" />
              <span>Tambah Opsi Dekorasi</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {decorAddons.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                      {d.name}
                    </h4>
                    <span className="shrink-0 font-bold text-[#9A7B2C]">
                      {formatRupiah(d.price)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#5C584F]">{d.description}</p>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-[#F0EAE0] pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingDecor({ ...d })}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1B4332]/25 px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Hapus dekorasi "${d.name}"?`)) {
                        deleteDecorAddon(d.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" />
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: EDIT / ADD PACKAGE */}
      {editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122E22]/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#D4AF37]/50 bg-[#FAF8F5] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D4AF37]/25 bg-[#1B4332] px-6 py-4 text-[#FAF8F5]">
              <h3 className="font-serif-luxury text-2xl font-semibold">
                Editor Paket Buffet
              </h3>
              <button
                type="button"
                onClick={() => setEditingPkg(null)}
                className="rounded-full p-1.5 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editingPkg.name.trim()) return;
                savePackage(editingPkg);
                setEditingPkg(null);
              }}
              className="space-y-4 p-6 text-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Nama Paket *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPkg.name}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Tingkatan (Tier) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPkg.tier}
                    onChange={(e) =>
                      setEditingPkg({ ...editingPkg, tier: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Harga per Porsi / Pax (IDR) *
                  </label>
                  <input
                    type="number"
                    min={10000}
                    step={5000}
                    required
                    value={editingPkg.pricePerPax}
                    onChange={(e) =>
                      setEditingPkg({
                        ...editingPkg,
                        pricePerPax: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm font-bold text-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Minimal Pemesanan (Pax) *
                  </label>
                  <input
                    type="number"
                    min={50}
                    step={50}
                    required
                    value={editingPkg.minPax}
                    onChange={(e) =>
                      setEditingPkg({
                        ...editingPkg,
                        minPax: Number(e.target.value) || 100,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#4D4940]">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={editingPkg.tagline}
                  onChange={(e) =>
                    setEditingPkg({ ...editingPkg, tagline: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              {/* Photo Picker */}
              <div className="rounded-2xl border border-[#E5DEC9] bg-white p-4">
                <label className="flex items-center gap-1.5 font-semibold text-[#1B4332]">
                  <ImageIcon className="h-4 w-4 text-[#D4AF37]" />
                  Foto Paket Makanan
                </label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={editingPkg.image}
                    alt="Preview"
                    className="h-24 w-36 rounded-xl object-cover border border-[#E5DEC9]"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="URL gambar atau ./images/..."
                      value={editingPkg.image}
                      onChange={(e) =>
                        setEditingPkg({ ...editingPkg, image: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1B4332] px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF8F5] hover:bg-[#122E22]">
                        <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>Upload Foto Lokal</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileToDataUrl(e.target.files?.[0], (url) =>
                              setEditingPkg({ ...editingPkg, image: url })
                            )
                          }
                        />
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingPkg({
                              ...editingPkg,
                              image: e.target.value,
                            });
                          }
                        }}
                        className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-medium"
                      >
                        <option value="">Atau pilih galeri preset...</option>
                        {PRESET_FOOD_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Menu Sections (1 item per line) */}
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    { key: 'appetizer', label: 'Appetizer (1 menu per baris)' },
                    { key: 'mainCourse', label: 'Main Course (1 menu per baris)' },
                    { key: 'dessert', label: 'Dessert (1 menu per baris)' },
                    { key: 'beverages', label: 'Beverages (1 menu per baris)' },
                  ] as const
                ).map((sec) => (
                  <div key={sec.key}>
                    <label className="font-semibold text-[#4D4940]">
                      {sec.label}
                    </label>
                    <textarea
                      rows={4}
                      value={editingPkg.menu[sec.key].join('\n')}
                      onChange={(e) =>
                        setEditingPkg({
                          ...editingPkg,
                          menu: {
                            ...editingPkg.menu,
                            [sec.key]: e.target.value
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E5DEC9] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingPkg(null)}
                  className="rounded-full border border-[#DDD5C3] px-5 py-2.5 text-xs font-semibold text-[#5C584F]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#122E22]"
                >
                  Simpan Perubahan Paket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT / ADD FOOD STALL */}
      {editingStall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122E22]/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#D4AF37]/50 bg-[#FAF8F5] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#D4AF37]/25 bg-[#1B4332] px-6 py-4 text-[#FAF8F5]">
              <h3 className="font-serif-luxury text-2xl font-semibold">
                Editor Menu Pondokan
              </h3>
              <button
                type="button"
                onClick={() => setEditingStall(null)}
                className="rounded-full p-1.5 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editingStall.name.trim()) return;
                saveStall(editingStall);
                setEditingStall(null);
              }}
              className="space-y-4 p-6 text-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="font-semibold text-[#4D4940]">
                    Nama Menu Pondokan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bakwan Malang Royal / Sushi Live Bar"
                    value={editingStall.name}
                    onChange={(e) =>
                      setEditingStall({ ...editingStall, name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Kategori
                  </label>
                  <select
                    value={editingStall.category}
                    onChange={(e) =>
                      setEditingStall({
                        ...editingStall,
                        category: e.target.value as StallCategory,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  >
                    <option value="Nusantara">Nusantara</option>
                    <option value="Internasional">Internasional</option>
                    <option value="Dessert & Minuman">Dessert & Minuman</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Harga per Porsi (IDR) *
                  </label>
                  <input
                    type="number"
                    min={5000}
                    step={1000}
                    required
                    value={editingStall.pricePerPortion}
                    onChange={(e) =>
                      setEditingStall({
                        ...editingStall,
                        pricePerPortion: Number(e.target.value) || 0,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm font-bold text-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Minimal Porsi
                  </label>
                  <input
                    type="number"
                    min={50}
                    step={50}
                    value={editingStall.minPortion}
                    onChange={(e) =>
                      setEditingStall({
                        ...editingStall,
                        minPortion: Number(e.target.value) || 50,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#4D4940]">
                    Label Satuan
                  </label>
                  <input
                    type="text"
                    value={editingStall.unitLabel}
                    onChange={(e) =>
                      setEditingStall({
                        ...editingStall,
                        unitLabel: e.target.value,
                      })
                    }
                    placeholder="porsi / cup / mangkuk"
                    className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#4D4940]">
                  Deskripsi Hidangan
                </label>
                <textarea
                  rows={3}
                  value={editingStall.description}
                  onChange={(e) =>
                    setEditingStall({
                      ...editingStall,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              {/* Photo Picker */}
              <div className="rounded-2xl border border-[#E5DEC9] bg-white p-4">
                <label className="flex items-center gap-1.5 font-semibold text-[#1B4332]">
                  <ImageIcon className="h-4 w-4 text-[#D4AF37]" />
                  Foto Makanan Pondokan
                </label>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={editingStall.image}
                    alt="Preview"
                    className="h-20 w-28 rounded-xl object-cover border border-[#E5DEC9]"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={editingStall.image}
                      onChange={(e) =>
                        setEditingStall({
                          ...editingStall,
                          image: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1B4332] px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF8F5]">
                        <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>Upload Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileToDataUrl(e.target.files?.[0], (url) =>
                              setEditingStall({ ...editingStall, image: url })
                            )
                          }
                        />
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingStall({
                              ...editingStall,
                              image: e.target.value,
                            });
                          }
                        }}
                        className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-[11px]"
                      >
                        <option value="">Pilih galeri preset...</option>
                        {PRESET_FOOD_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#1B4332]">
                <input
                  type="checkbox"
                  checked={!!editingStall.isPopular}
                  onChange={(e) =>
                    setEditingStall({
                      ...editingStall,
                      isPopular: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-[#1B4332]"
                />
                <span>Tandai sebagai menu Favorit di katalog Client</span>
              </label>

              <div className="flex justify-end gap-2 border-t border-[#E5DEC9] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingStall(null)}
                  className="rounded-full border border-[#DDD5C3] px-5 py-2.5 text-xs font-semibold text-[#5C584F]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#122E22]"
                >
                  Simpan Menu Pondokan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT / ADD DECOR */}
      {editingDecor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122E22]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#FAF8F5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/25 bg-[#1B4332] px-6 py-4 text-[#FAF8F5]">
              <h3 className="font-serif-luxury text-2xl font-semibold">
                Editor Tambahan Dekorasi
              </h3>
              <button
                type="button"
                onClick={() => setEditingDecor(null)}
                className="rounded-full p-1.5 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editingDecor.name.trim()) return;
                saveDecorAddon(editingDecor);
                setEditingDecor(null);
              }}
              className="space-y-4 p-6 text-xs"
            >
              <div>
                <label className="font-semibold text-[#4D4940]">
                  Nama Paket Dekorasi *
                </label>
                <input
                  type="text"
                  required
                  value={editingDecor.name}
                  onChange={(e) =>
                    setEditingDecor({ ...editingDecor, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#4D4940]">
                  Harga (IDR) *
                </label>
                <input
                  type="number"
                  min={500000}
                  step={250000}
                  required
                  value={editingDecor.price}
                  onChange={(e) =>
                    setEditingDecor({
                      ...editingDecor,
                      price: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm font-bold text-[#1B4332]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#4D4940]">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={editingDecor.description}
                  onChange={(e) =>
                    setEditingDecor({
                      ...editingDecor,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DDD5C3] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E5DEC9] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingDecor(null)}
                  className="rounded-full border border-[#DDD5C3] px-5 py-2.5 text-xs font-semibold text-[#5C584F]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#1B4332] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5]"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
