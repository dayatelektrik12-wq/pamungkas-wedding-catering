import React, { useState } from 'react';
import { Crown, Menu, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useCatering } from '../context/CateringContext';

interface NavbarProps {
  onNavigateSection?: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigateSection }) => {
  const { role, setRole, orders } = useCatering();
  const [mobileOpen, setMobileOpen] = useState(false);

  const pendingCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Food Tasting'
  ).length;

  const navLinks = [
    { label: 'Beranda', id: 'beranda' },
    { label: 'Paket Buffet', id: 'paket-buffet' },
    { label: 'Menu Pondokan', id: 'pondokan' },
    { label: 'Simulasi & Booking', id: 'simulasi' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    if (role !== 'client') {
      setRole('client');
      setTimeout(() => onNavigateSection?.(id), 80);
    } else {
      onNavigateSection?.(id);
    }
  };

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[#D4AF37]/25 bg-[#FAF8F5]/92 backdrop-blur-md transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLinkClick('beranda')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#1B4332] text-[#D4AF37] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif-luxury block text-xl font-semibold leading-none tracking-wide text-[#1B4332] sm:text-2xl">
              {BRAND.name}
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A7542]">
              {BRAND.subtitle}
            </span>
          </div>
        </button>

        {/* Desktop Nav Links (Client mode) */}
        {role === 'client' && (
          <nav className="hidden items-center gap-7 lg:flex">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="text-sm font-medium text-[#3D3A33] transition-colors hover:text-[#1B4332] relative after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D4AF37] after:transition-all hover:after:w-full"
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        {/* Role Switcher + Mobile Hamburger */}
        <div className="flex items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Pilih Role Pengguna"
            className="flex items-center rounded-full border border-[#1B4332]/15 bg-[#EFECE4] p-1 shadow-inner"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'client'}
              onClick={() => setRole('client')}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 ${
                role === 'client'
                  ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                  : 'text-[#5C584F] hover:text-[#1B4332]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Client</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              onClick={() => setRole('admin')}
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-3.5 ${
                role === 'admin'
                  ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                  : 'text-[#5C584F] hover:text-[#1B4332]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>Admin</span>
              {pendingCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4AF37] px-1 text-[10px] font-bold text-[#1B4332]">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {role === 'client' && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1B4332]/15 bg-white text-[#1B4332] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {role === 'client' && mobileOpen && (
        <div className="border-t border-[#D4AF37]/20 bg-[#FAF8F5] px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#1B4332]/5 hover:text-[#1B4332]"
              >
                <span>{item.label}</span>
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
