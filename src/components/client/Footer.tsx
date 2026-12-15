import React from 'react';
import { Crown, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../../config/brand';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print emerald-pattern border-t border-[#D4AF37]/30 text-[#E7E2D8]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#122E22] text-[#D4AF37]">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif-luxury text-2xl font-semibold text-[#FAF8F5]">
                  {BRAND.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
                  {BRAND.subtitle}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#D5CFC2]">
              {BRAND.tagline}. Melayani resepsi pernikahan intimate hingga grand
              ballroom di seluruh Jabodetabek dengan dapur tersertifikasi Halal
              dan tim pramusaji profesional.
            </p>
          </div>

          <div>
            <h4 className="font-serif-luxury text-xl font-semibold text-[#FAF8F5]">
              Private Tasting Lounge
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D5CFC2]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{BRAND.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{BRAND.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{BRAND.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Instagram className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>{BRAND.instagram}</span>
              </li>
            </ul>
            <a
              href={buildWhatsAppUrl(
                `Halo ${BRAND.name}, saya ingin berkonsultasi mengenai paket catering pernikahan dan jadwal Food Tasting.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#122E22] shadow-sm transition hover:bg-[#E2BE4C]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat WhatsApp Concierge</span>
            </a>
          </div>

          <div>
            <h4 className="font-serif-luxury text-xl font-semibold text-[#FAF8F5]">
              Jam Operasional Konsultasi
            </h4>
            <div className="mt-4 space-y-2 rounded-2xl border border-[#D4AF37]/25 bg-[#122E22]/60 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#C8C0B0]">Selasa – Jumat</span>
                <span className="font-medium text-[#FAF8F5]">09:30 – 18:00 WIB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C8C0B0]">Sabtu – Minggu</span>
                <span className="font-medium text-[#FAF8F5]">10:00 – 17:00 WIB</span>
              </div>
              <div className="flex justify-between border-t border-[#D4AF37]/15 pt-2">
                <span className="text-[#C8C0B0]">Sesi Food Tasting</span>
                <span className="font-medium text-[#D4AF37]">By Appointment</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#D4AF37]/20 pt-6 text-xs text-[#BFB7A6] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p>Dirancang dengan kemewahan abadi · Warm Ivory, Deep Emerald & Champagne Gold</p>
        </div>
      </div>
    </footer>
  );
};
