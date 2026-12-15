import React, { useState } from 'react';
import {
  Check,
  ChefHat,
  Coffee,
  Crown,
  IceCream,
  Salad,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useCatering } from '../../context/CateringContext';
import type { BuffetMenuSections, BuffetPackage } from '../../types/catering';
import { formatRupiah } from '../../utils/format';

interface BuffetCatalogProps {
  selectedPackageId: string;
  onSelectPackage: (pkg: BuffetPackage) => void;
}

const MENU_TABS: {
  key: keyof BuffetMenuSections;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'appetizer', label: 'Appetizer', icon: Salad },
  { key: 'mainCourse', label: 'Main Course', icon: UtensilsCrossed },
  { key: 'dessert', label: 'Dessert', icon: IceCream },
  { key: 'beverages', label: 'Beverages', icon: Coffee },
];

export const BuffetCatalog: React.FC<BuffetCatalogProps> = ({
  selectedPackageId,
  onSelectPackage,
}) => {
  const { packages } = useCatering();
  const [activeTabs, setActiveTabs] = useState<
    Record<string, keyof BuffetMenuSections>
  >({});
  const [expandedAll, setExpandedAll] = useState<Record<string, boolean>>({});

  const getActiveTab = (pkgId: string): keyof BuffetMenuSections =>
    activeTabs[pkgId] || 'mainCourse';

  return (
    <section id="paket-buffet" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9A7B2C]">
            <Crown className="h-4 w-4 text-[#D4AF37]" />
            <span>Kurasi Paket Utama</span>
          </div>
          <h2 className="font-serif-luxury mt-3 text-4xl font-semibold text-[#1B4332] sm:text-5xl">
            Katalog Paket Buffet Pernikahan
          </h2>
          <div className="gold-divider mx-auto mt-4 h-[1.5px] w-28" />
          <p className="mt-4 text-sm leading-relaxed text-[#5C584F] sm:text-base">
            Tiga tingkatan paket jamuan yang dirancang khusus untuk berbagai skala
            resepsi. Setiap hidangan dimasak langsung pada hari acara dengan
            bahan baku premium.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="mt-14 grid gap-8 lg:grid-cols-3">
          {packages.map((pkg) => {
            const isSelected = selectedPackageId === pkg.id;
            const currentTab = getActiveTab(pkg.id);
            const showAll = !!expandedAll[pkg.id];
            const isGold = pkg.featured || pkg.tier.toLowerCase() === 'gold';

            return (
              <article
                key={pkg.id}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border transition-all duration-300 ${
                  isGold
                    ? 'border-[#D4AF37] bg-white shadow-xl shadow-[#1B4332]/8 lg:-translate-y-2'
                    : 'border-[#E5DEC9] bg-white shadow-md shadow-[#1B4332]/5 hover:border-[#D4AF37]/70 hover:shadow-xl'
                } ${isSelected ? 'ring-2 ring-[#1B4332] ring-offset-2 ring-offset-[#FAF8F5]' : ''}`}
              >
                {/* Photo Header */}
                <div className="relative h-56 overflow-hidden bg-[#1B4332]">
                  <img
                    src={pkg.image}
                    alt={pkg.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#122E22]/90 via-[#122E22]/25 to-transparent" />

                  {/* Tier Badges */}
                  <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#122E22]/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8C868] backdrop-blur-sm border border-[#D4AF37]/40">
                      <Sparkles className="h-3 w-3" />
                      {pkg.tier}
                    </span>

                    {isGold && (
                      <span className="rounded-full bg-[#D4AF37] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#122E22] shadow-sm">
                        Paling Diminati
                      </span>
                    )}
                  </div>

                  {/* Title & Price overlay */}
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-serif-luxury text-3xl font-semibold text-[#FAF8F5]">
                        {pkg.name}
                      </h3>
                      <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#E7E2D8]">
                        <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>Minimal pemesanan {pkg.minPax} pax</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  {/* Price Row */}
                  <div className="flex items-baseline justify-between border-b border-[#EFEAE0] pb-4">
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-[#7A7467]">
                        Harga Investasi
                      </span>
                      <div className="mt-0.5 flex items-baseline gap-1">
                        <span className="font-serif-luxury text-3xl font-bold text-[#1B4332]">
                          {formatRupiah(pkg.pricePerPax)}
                        </span>
                        <span className="text-xs font-medium text-[#7A7467]">
                          / pax
                        </span>
                      </div>
                    </div>
                    <span className="rounded-xl bg-[#FAF8F5] px-3 py-1.5 text-right text-[11px] font-medium text-[#5C584F] border border-[#E9E2D2]">
                      Mulai dari{' '}
                      <strong className="block text-[#1B4332]">
                        {formatRupiah(pkg.pricePerPax * pkg.minPax)}
                      </strong>
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#5C584F]">
                    {pkg.tagline}
                  </p>

                  {/* Highlights */}
                  <ul className="mt-4 space-y-2">
                    {pkg.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2 text-xs text-[#3D3A33]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Menu Details */}
                  <div className="mt-6 flex-1 rounded-2xl border border-[#ECE6D8] bg-[#FAF8F5] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B4332]">
                        <ChefHat className="h-3.5 w-3.5 text-[#D4AF37]" />
                        Rincian Menu
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAll((prev) => ({
                            ...prev,
                            [pkg.id]: !prev[pkg.id],
                          }))
                        }
                        className="text-[11px] font-semibold text-[#9A7B2C] underline-offset-2 hover:underline"
                      >
                        {showAll ? 'Tampilan Ringkas' : 'Lihat Semua Kategori'}
                      </button>
                    </div>

                    {!showAll ? (
                      <>
                        <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2">
                          {MENU_TABS.map((tab) => {
                            const active = currentTab === tab.key;
                            const TabIcon = tab.icon;
                            return (
                              <button
                                key={tab.key}
                                type="button"
                                onClick={() =>
                                  setActiveTabs((prev) => ({
                                    ...prev,
                                    [pkg.id]: tab.key,
                                  }))
                                }
                                className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all ${
                                  active
                                    ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                                    : 'bg-white text-[#5C584F] hover:bg-[#1B4332]/8 hover:text-[#1B4332]'
                                }`}
                              >
                                <TabIcon className="h-3 w-3 shrink-0" />
                                <span className="truncate">{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <ul className="mt-3.5 space-y-2">
                          {pkg.menu[currentTab].map((dish) => (
                            <li
                              key={dish}
                              className="flex items-start gap-2 text-xs leading-snug text-[#2E2C27]"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />
                              <span>{dish}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <div className="mt-3 space-y-3.5">
                        {MENU_TABS.map((tab) => (
                          <div key={tab.key}>
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#1B4332]">
                              {tab.label}
                            </h4>
                            <ul className="mt-1.5 space-y-1">
                              {pkg.menu[tab.key].map((dish) => (
                                <li
                                  key={dish}
                                  className="flex items-start gap-2 text-xs leading-snug text-[#3D3A33]"
                                >
                                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D4AF37]" />
                                  <span>{dish}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* CTA */}
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition-all ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#122E22] shadow-md'
                        : isGold
                        ? 'bg-[#1B4332] text-[#FAF8F5] shadow-md hover:bg-[#122E22]'
                        : 'border border-[#1B4332] bg-transparent text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Terpilih di Simulasi</span>
                      </>
                    ) : (
                      <span>Pilih Paket {pkg.tier} untuk Simulasi</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
