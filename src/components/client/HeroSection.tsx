import React from 'react';
import { Award, CalendarHeart, CheckCircle2, ChefHat, Sparkles, Utensils } from 'lucide-react';
import { BRAND } from '../../config/brand';

interface HeroSectionProps {
  onStartSimulation: () => void;
  onBookTasting: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartSimulation,
  onBookTasting,
}) => {
  return (
    <section id="beranda" className="relative overflow-hidden bg-[#122E22]">
      {/* Background Banquet Image */}
      <div className="absolute inset-0">
        <img
          src="./images/hero-banquet.jpg"
          alt="Resepsi Pernikahan Mewah Pamungkas Wedding Catering"
          className="h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#122E22]/95 via-[#1B4332]/82 to-[#122E22]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#122E22] via-transparent to-[#122E22]/40" />
      </div>

      {/* Subtle ornamental frame */}
      <div className="pointer-events-none absolute inset-4 hidden rounded-3xl border border-[#D4AF37]/20 sm:block" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8 lg:pb-28 lg:pt-32">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#1B4332]/75 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-[#F2DC9B] backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Exclusive Bridal Gastronomy · Est. 2014</span>
          </div>

          <h1 className="font-serif-luxury mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-[#FAF8F5] sm:text-6xl lg:text-[4.25rem]">
            Sajian Jamuan{' '}
            <span className="italic text-[#E8C868]">Pernikahan Mewah</span> yang
            Abadi di Setiap Kenangan
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#E7E2D8] sm:text-lg">
            {BRAND.name} menghadirkan kurasi kuliner Nusantara bangsawan dan
            gastronomi internasional terbaik, dipersiapkan dengan standar
            hotel bintang lima, pelayanan pramusaji elegan, dan transparansi
            perencanaan biaya sejak hari pertama.
          </p>

          {/* Primary CTAs */}
          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onStartSimulation}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#D4AF37] px-7 py-4 text-sm font-semibold tracking-wide text-[#122E22] shadow-lg shadow-[#D4AF37]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E2BE4C] hover:shadow-xl"
            >
              <Utensils className="h-4 w-4 transition-transform group-hover:rotate-12" />
              <span>Simulasi Paket Pernikahan</span>
            </button>

            <button
              type="button"
              onClick={onBookTasting}
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#FAF8F5]/45 bg-[#FAF8F5]/10 px-7 py-4 text-sm font-semibold tracking-wide text-[#FAF8F5] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4AF37] hover:bg-[#FAF8F5]/18"
            >
              <CalendarHeart className="h-4 w-4 text-[#D4AF37]" />
              <span>Booking Food Tasting</span>
            </button>
          </div>

          {/* Trust Bar */}
          <div className="mt-12 grid grid-cols-2 gap-4 border-t border-[#D4AF37]/25 pt-8 sm:grid-cols-4">
            {[
              { icon: Award, value: '100% Halal', label: 'Tersertifikasi MUI & Higienis' },
              { icon: ChefHat, value: '500+ Resepsi', label: 'Ballroom & Gedung Rekanan' },
              { icon: CheckCircle2, value: 'Live Kitchen', label: 'Bahan Segar di Hari Acara' },
              { icon: Sparkles, value: '4.9 / 5.0', label: 'Kepuasan Mempelai & Keluarga' },
            ].map((stat) => (
              <div key={stat.value} className="flex items-start gap-2.5">
                <stat.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <div>
                  <p className="font-serif-luxury text-xl font-semibold leading-none text-[#FAF8F5]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-[#D5CFC2]">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
