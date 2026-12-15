import React, { useState } from 'react';
import { Flame, Minus, Plus, ShoppingBag, Sparkles, Utensils } from 'lucide-react';
import { useCatering } from '../../context/CateringContext';
import type { StallCategory } from '../../types/catering';
import { formatRupiah } from '../../utils/format';

interface FoodStallsSectionProps {
  selectedStalls: Record<string, number>;
  onUpdateStallPortion: (stallId: string, portions: number) => void;
  onJumpToSimulator: () => void;
}

const CATEGORIES: ('Semua' | StallCategory)[] = [
  'Semua',
  'Nusantara',
  'Internasional',
  'Dessert & Minuman',
];

export const FoodStallsSection: React.FC<FoodStallsSectionProps> = ({
  selectedStalls,
  onUpdateStallPortion,
  onJumpToSimulator,
}) => {
  const { stalls } = useCatering();
  const [activeCategory, setActiveCategory] = useState<'Semua' | StallCategory>(
    'Semua'
  );

  const filteredStalls =
    activeCategory === 'Semua'
      ? stalls
      : stalls.filter((s) => s.category === activeCategory);

  const selectedCount = Object.values(selectedStalls).filter((q) => q > 0).length;
  const totalSelectedPortions = Object.values(selectedStalls).reduce(
    (sum, q) => sum + (q > 0 ? q : 0),
    0
  );

  return (
    <section
      id="pondokan"
      className="relative border-y border-[#E6DEC9] bg-[#F3EFE6]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9A7B2C]">
              <Utensils className="h-4 w-4 text-[#D4AF37]" />
              <span>Gubukan & Live Station</span>
            </div>
            <h2 className="font-serif-luxury mt-3 text-4xl font-semibold text-[#1B4332] sm:text-5xl">
              Menu Pondokan (Food Stalls)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5C584F] sm:text-base">
              Lengkapi kemeriahan resepsi Anda dengan sajian gubukan satuan
              pilihan. Atur jumlah porsi secara fleksibel dan otomatis masuk ke
              kalkulator simulasi biaya.
            </p>
          </div>

          {selectedCount > 0 && (
            <button
              type="button"
              onClick={onJumpToSimulator}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#1B4332] px-5 py-3 text-xs font-semibold text-[#FAF8F5] shadow-md transition hover:bg-[#122E22]"
            >
              <ShoppingBag className="h-4 w-4 text-[#D4AF37]" />
              <span>
                {selectedCount} Pondokan ({totalSelectedPortions} porsi) · Lihat
                Simulasi
              </span>
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all ${
                  active
                    ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                    : 'border border-[#DDD5C3] bg-white text-[#5C584F] hover:border-[#D4AF37] hover:text-[#1B4332]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Stall Cards Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStalls.map((stall) => {
            const currentQty = selectedStalls[stall.id] || 0;
            const isChosen = currentQty > 0;

            return (
              <article
                key={stall.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                  isChosen
                    ? 'border-[#D4AF37] shadow-lg shadow-[#D4AF37]/12 ring-1 ring-[#D4AF37]/50'
                    : 'border-[#E6DEC9] shadow-sm hover:border-[#D4AF37]/60 hover:shadow-md'
                }`}
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden bg-[#1B4332]">
                  <img
                    src={stall.image}
                    alt={stall.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#122E22]/75 via-transparent to-transparent" />

                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FAF8F5]/92 px-3 py-1 text-[11px] font-semibold text-[#1B4332] backdrop-blur-sm">
                      {stall.category}
                    </span>
                    {stall.isPopular && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#122E22]">
                        <Flame className="h-3 w-3" />
                        Favorit
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                    <div>
                      <p className="font-serif-luxury text-2xl font-bold text-[#FAF8F5]">
                        {formatRupiah(stall.pricePerPortion)}
                      </p>
                      <p className="text-[11px] text-[#E6DFD2]">
                        per {stall.unitLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    {stall.name}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5C584F]">
                    {stall.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F0EAE0] pt-4">
                    <span className="text-[11px] text-[#7A7467]">
                      Min. <strong className="text-[#1B4332]">{stall.minPortion}</strong> porsi
                    </span>

                    {!isChosen ? (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStallPortion(stall.id, stall.minPortion)
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#122E22]"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>Tambah ({stall.minPortion})</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Kurangi porsi ${stall.name}`}
                          onClick={() => {
                            const next = currentQty - 50;
                            onUpdateStallPortion(
                              stall.id,
                              next < stall.minPortion ? 0 : next
                            );
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1B4332]/25 bg-[#FAF8F5] text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[4.5rem] text-center text-xs font-bold text-[#1B4332]">
                          {currentQty} porsi
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah porsi ${stall.name}`}
                          onClick={() =>
                            onUpdateStallPortion(stall.id, currentQty + 50)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] text-[#FAF8F5] transition hover:bg-[#122E22]"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isChosen && (
                    <div className="mt-2.5 flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-1.5 text-[11px]">
                      <span className="flex items-center gap-1 text-[#7A7467]">
                        <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                        Subtotal pondokan
                      </span>
                      <span className="font-semibold text-[#1B4332]">
                        {formatRupiah(currentQty * stall.pricePerPortion)}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
