import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Printer,
  Square,
  UtensilsCrossed,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useCatering } from '../../context/CateringContext';
import type { IngredientCategory } from '../../types/catering';
import {
  addDays,
  formatDateID,
  formatNumber,
  formatShortDateID,
  getMondayOfWeek,
  toISODate,
} from '../../utils/format';

interface AggregatedIngredient {
  key: string;
  name: string;
  unit: string;
  category: IngredientCategory;
  totalQty: number;
  sources: string[];
}

const CATEGORY_ORDER: IngredientCategory[] = [
  'Protein & Daging',
  'Karbohidrat & Pokok',
  'Sayuran & Bumbu',
  'Bakery & Dairy',
  'Dessert & Minuman',
];

export const KitchenSheetTab: React.FC = () => {
  const { orders, packages, stalls } = useCatering();

  // Default to week of 2026-11-26 -> Monday 2026-11-23 .. Sunday 2026-11-29
  const [weekStart, setWeekStart] = useState<Date>(() =>
    getMondayOfWeek(new Date(2026, 10, 26))
  );
  const [includeTentative, setIncludeTentative] = useState(false);
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>({});

  const weekEnd = useMemo(() => addDays(weekStart, 6), [weekStart]);
  const startISO = toISODate(weekStart);
  const endISO = toISODate(weekEnd);

  const weeklyEvents = useMemo(() => {
    return orders
      .filter((o) => {
        if (o.eventDate < startISO || o.eventDate > endISO) return false;
        if (includeTentative) return true;
        return (
          o.status === 'DP Paid' ||
          o.status === 'Pelunasan' ||
          o.status === 'Selesai'
        );
      })
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  }, [orders, startISO, endISO, includeTentative]);

  // Totals: Buffet pax per package, Stall portions per stall, Aggregated ingredients
  const {
    totalBuffetPax,
    totalStallPortions,
    buffetBreakdown,
    stallBreakdown,
    ingredientsByCategory,
  } = useMemo(() => {
    let buffetPaxSum = 0;
    let stallPortionSum = 0;

    const buffetMap: Record<
      string,
      { packageName: string; tier: string; pax: number; dishes: string[] }
    > = {};
    const stallMap: Record<
      string,
      { stallName: string; portions: number; unitLabel: string }
    > = {};
    const ingMap: Record<string, AggregatedIngredient> = {};

    const addIngredient = (
      name: string,
      unit: string,
      category: IngredientCategory,
      qty: number,
      source: string
    ) => {
      const key = `${name.toLowerCase()}__${unit.toLowerCase()}`;
      if (!ingMap[key]) {
        ingMap[key] = {
          key,
          name,
          unit,
          category,
          totalQty: 0,
          sources: [],
        };
      }
      ingMap[key].totalQty += qty;
      if (!ingMap[key].sources.includes(source)) {
        ingMap[key].sources.push(source);
      }
    };

    for (const ev of weeklyEvents) {
      buffetPaxSum += ev.pax;
      const pkg = packages.find((p) => p.id === ev.packageId);

      if (!buffetMap[ev.packageId]) {
        buffetMap[ev.packageId] = {
          packageName: pkg?.name || ev.packageName,
          tier: pkg?.tier || 'Buffet',
          pax: 0,
          dishes: pkg
            ? [
                ...pkg.menu.mainCourse.slice(0, 3),
                ...pkg.menu.appetizer.slice(0, 1),
              ]
            : [],
        };
      }
      buffetMap[ev.packageId].pax += ev.pax;

      if (pkg) {
        for (const ing of pkg.ingredients) {
          addIngredient(
            ing.name,
            ing.unit,
            ing.category,
            (ing.qtyPer100 * ev.pax) / 100,
            `${pkg.name} (${ev.clientName})`
          );
        }
      }

      for (const st of ev.stalls) {
        stallPortionSum += st.portions;
        const stallDef = stalls.find((s) => s.id === st.stallId);
        if (!stallMap[st.stallId]) {
          stallMap[st.stallId] = {
            stallName: stallDef?.name || st.stallName,
            portions: 0,
            unitLabel: stallDef?.unitLabel || 'porsi',
          };
        }
        stallMap[st.stallId].portions += st.portions;

        if (stallDef) {
          for (const ing of stallDef.ingredients) {
            addIngredient(
              ing.name,
              ing.unit,
              ing.category,
              (ing.qtyPer100 * st.portions) / 100,
              `${stallDef.name}`
            );
          }
        }
      }
    }

    const grouped: Record<IngredientCategory, AggregatedIngredient[]> = {
      'Protein & Daging': [],
      'Karbohidrat & Pokok': [],
      'Sayuran & Bumbu': [],
      'Bakery & Dairy': [],
      'Dessert & Minuman': [],
    };
    for (const item of Object.values(ingMap)) {
      grouped[item.category].push(item);
    }
    for (const cat of CATEGORY_ORDER) {
      grouped[cat].sort((a, b) => b.totalQty - a.totalQty);
    }

    return {
      totalBuffetPax: buffetPaxSum,
      totalStallPortions: stallPortionSum,
      buffetBreakdown: Object.values(buffetMap),
      stallBreakdown: Object.values(stallMap).sort(
        (a, b) => b.portions - a.portions
      ),
      ingredientsByCategory: grouped,
    };
  }, [weeklyEvents, packages, stalls]);

  const toggleChecked = (key: string) => {
    setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Week Picker */}
      <div className="rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9A7B2C]">
              <ChefHat className="h-4 w-4 text-[#D4AF37]" />
              <span>Operasional Dapur & Belanja · {BRAND.name}</span>
            </div>
            <h2 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#1B4332]">
              Rekap Dapur (Kitchen Sheet Mingguan)
            </h2>
            <p className="text-xs text-[#6B665C]">
              Otomatis menjumlahkan porsi masak & kalkulasi kebutuhan bahan baku
              dari seluruh event pada minggu terpilih.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWeekStart(getMondayOfWeek(new Date(2026, 10, 26)))}
              className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B4332] hover:border-[#D4AF37]"
            >
              Minggu Ini
            </button>
            <button
              type="button"
              onClick={() => setWeekStart(getMondayOfWeek(new Date(2026, 11, 3)))}
              className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#1B4332] hover:border-[#D4AF37]"
            >
              Minggu Depan
            </button>
            <div className="flex items-center rounded-full border border-[#1B4332]/20 bg-[#FAF8F5] p-1">
              <button
                type="button"
                aria-label="Minggu sebelumnya"
                onClick={() => setWeekStart((d) => addDays(d, -7))}
                className="rounded-full p-1.5 text-[#1B4332] hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3 text-xs font-bold text-[#1B4332]">
                {formatShortDateID(startISO)} – {formatShortDateID(endISO)}
              </span>
              <button
                type="button"
                aria-label="Minggu berikutnya"
                onClick={() => setWeekStart((d) => addDays(d, 7))}
                className="rounded-full p-1.5 text-[#1B4332] hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F5] shadow-sm hover:bg-[#122E22]"
            >
              <Printer className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Cetak Kitchen Sheet</span>
            </button>
          </div>
        </div>

        {/* Toggle tentative */}
        <div className="no-print mt-4 flex items-center justify-between border-t border-[#F3EFE6] pt-3 text-xs">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[#4D4940]">
            <input
              type="checkbox"
              checked={includeTentative}
              onChange={(e) => setIncludeTentative(e.target.checked)}
              className="h-4 w-4 rounded border-[#CFC6B2] accent-[#1B4332]"
            />
            <span>
              Sertakan pesanan berstatus <strong>Pending</strong> &{' '}
              <strong>Food Tasting</strong> dalam kalkulasi bahan
            </span>
          </label>
          <span className="text-[11px] text-[#7A7467]">
            Periode: <strong>{startISO}</strong> s/d <strong>{endISO}</strong>
          </span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Event Minggu Ini',
            value: `${weeklyEvents.length} Acara`,
            sub: includeTentative
              ? 'Semua status aktif'
              : 'Status DP Paid & Pelunasan',
          },
          {
            label: 'Total Porsi Buffet',
            value: `${formatNumber(totalBuffetPax, 0)} pax`,
            sub: `${buffetBreakdown.length} tingkatan paket`,
          },
          {
            label: 'Total Porsi Pondokan',
            value: `${formatNumber(totalStallPortions, 0)} porsi`,
            sub: `${stallBreakdown.length} jenis gubukan`,
          },
          {
            label: 'Total Output Dapur',
            value: `${formatNumber(totalBuffetPax + totalStallPortions, 0)}`,
            sub: 'Gabungan porsi buffet + stall',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-medium text-[#7A7467]">{kpi.label}</p>
            <p className="font-serif-luxury mt-1 text-3xl font-bold text-[#1B4332]">
              {kpi.value}
            </p>
            <p className="mt-1 text-[11px] text-[#9A7B2C]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {weeklyEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D0BE] bg-white p-12 text-center">
          <ClipboardList className="mx-auto h-12 w-12 text-[#C8BEA8]" />
          <h3 className="font-serif-luxury mt-3 text-2xl font-semibold text-[#1B4332]">
            Belum Ada Jadwal Masak di Minggu Ini
          </h3>
          <p className="mt-1 text-xs text-[#7A7467]">
            Gunakan tombol navigasi minggu di atas (coba &ldquo;Minggu Ini&rdquo;
            atau &ldquo;Minggu Depan&rdquo;) untuk melihat rekap produksi dapur.
          </p>
        </div>
      ) : (
        <>
          {/* Events + Portion Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Buffet & Pondokan Output */}
            <div className="space-y-6 lg:col-span-5">
              {/* Buffet Output */}
              <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                  <UtensilsCrossed className="h-5 w-5 text-[#D4AF37]" />
                  <span>Target Porsi Buffet</span>
                </h3>
                <div className="mt-4 space-y-3">
                  {buffetBreakdown.map((b) => (
                    <div
                      key={b.packageName}
                      className="rounded-2xl border border-[#ECE6D8] bg-[#FAF8F5] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A7B2C]">
                            {b.tier}
                          </span>
                          <p className="font-semibold text-[#1B4332]">
                            {b.packageName}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#1B4332] px-3.5 py-1 text-xs font-bold text-[#E8C868]">
                          {formatNumber(b.pax, 0)} pax
                        </span>
                      </div>
                      {b.dishes.length > 0 && (
                        <p className="mt-2 text-[11px] leading-relaxed text-[#5C584F]">
                          Menu utama: {b.dishes.join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Pondokan Output */}
              <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                  <ChefHat className="h-5 w-5 text-[#D4AF37]" />
                  <span>Target Porsi Pondokan</span>
                </h3>
                {stallBreakdown.length === 0 ? (
                  <p className="mt-3 text-xs text-[#7A7467]">
                    Tidak ada pesanan pondokan di minggu ini.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#F0EAE0]">
                    {stallBreakdown.map((st) => (
                      <div
                        key={st.stallName}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#1C1B18]">
                            {st.stallName}
                          </p>
                          <p className="text-[11px] text-[#7A7467]">
                            Satuan: {st.unitLabel}
                          </p>
                        </div>
                        <span className="rounded-lg bg-[#F5ECD1] px-3 py-1 font-bold text-[#1B4332]">
                          {formatNumber(st.portions, 0)} porsi
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Weekly Events List */}
              <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
                <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                  Jadwal Acara Minggu Ini
                </h3>
                <ul className="mt-3 space-y-2.5 text-xs">
                  {weeklyEvents.map((ev) => (
                    <li
                      key={ev.id}
                      className="rounded-xl border border-[#ECE6D8] bg-[#FAF8F5] p-3"
                    >
                      <div className="flex items-center justify-between font-semibold text-[#1B4332]">
                        <span>{ev.clientName}</span>
                        <span>{ev.pax} pax</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#5C584F]">
                        {formatDateID(ev.eventDate)} · {ev.eventTime}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7A7467]">
                        {ev.venue}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Raw Materials Calculation Sheet */}
            <div className="rounded-3xl border border-[#D4AF37]/50 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE6D8] pb-4">
                <div>
                  <h3 className="font-serif-luxury text-3xl font-semibold text-[#1B4332]">
                    Rekap Kebutuhan Bahan Baku
                  </h3>
                  <p className="text-xs text-[#6B665C]">
                    Kalkulasi otomatis dari seluruh resep paket buffet &
                    pondokan minggu ini. Centang item yang sudah disiapkan tim
                    purchasing.
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-6">
                {CATEGORY_ORDER.map((category) => {
                  const items = ingredientsByCategory[category];
                  if (!items || items.length === 0) return null;

                  return (
                    <div key={category}>
                      <h4 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                        <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                        {category}
                      </h4>
                      <div className="overflow-hidden rounded-2xl border border-[#ECE6D8]">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#7A7467]">
                            <tr>
                              <th className="w-9 px-3 py-2.5 text-center">
                                Siap
                              </th>
                              <th className="px-3 py-2.5">Nama Bahan Baku</th>
                              <th className="px-3 py-2.5 text-right">
                                Total Kebutuhan
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F3EFE6]">
                            {items.map((ing) => {
                              const done = !!checkedKeys[ing.key];
                              return (
                                <tr
                                  key={ing.key}
                                  onClick={() => toggleChecked(ing.key)}
                                  className={`cursor-pointer transition ${
                                    done
                                      ? 'bg-emerald-50/50 text-[#7A7467] line-through'
                                      : 'hover:bg-[#FAF8F5]'
                                  }`}
                                >
                                  <td className="px-3 py-2.5 text-center">
                                    {done ? (
                                      <CheckSquare className="mx-auto h-4 w-4 text-[#1B4332]" />
                                    ) : (
                                      <Square className="mx-auto h-4 w-4 text-[#BFB7A6]" />
                                    )}
                                  </td>
                                  <td className="px-3 py-2.5">
                                    <p className="font-semibold text-[#1C1B18]">
                                      {ing.name}
                                    </p>
                                    <p className="text-[10px] text-[#8C8577] no-underline">
                                      Untuk: {ing.sources.slice(0, 3).join(', ')}
                                      {ing.sources.length > 3
                                        ? ` +${ing.sources.length - 3}`
                                        : ''}
                                    </p>
                                  </td>
                                  <td className="px-3 py-2.5 text-right font-bold text-[#1B4332]">
                                    {formatNumber(ing.totalQty, 1)}{' '}
                                    <span className="font-normal text-[#6B665C]">
                                      {ing.unit}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
