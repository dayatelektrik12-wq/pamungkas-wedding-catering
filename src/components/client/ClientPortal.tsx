import React, { useState } from 'react';
import { useCatering } from '../../context/CateringContext';
import type { BookingIntent, BuffetPackage } from '../../types/catering';
import { BookingSimulator } from './BookingSimulator';
import { BuffetCatalog } from './BuffetCatalog';
import { FoodStallsSection } from './FoodStallsSection';
import { Footer } from './Footer';
import { HeroSection } from './HeroSection';

interface ClientPortalProps {
  onScrollTo: (id: string) => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ onScrollTo }) => {
  const { packages } = useCatering();

  const defaultPkg =
    packages.find((p) => p.featured) || packages[0];

  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    defaultPkg?.id || 'pkg-gold'
  );
  const [selectedStalls, setSelectedStalls] = useState<Record<string, number>>({
    'stall-kambing': 200,
    'stall-zuppa': 200,
  });
  const [bookingIntent, setBookingIntent] =
    useState<BookingIntent>('Food Tasting');

  const handleSelectPackage = (pkg: BuffetPackage) => {
    setSelectedPackageId(pkg.id);
    onScrollTo('simulasi');
  };

  const handleUpdateStallPortion = (stallId: string, portions: number) => {
    setSelectedStalls((prev) => {
      const next = { ...prev };
      if (portions <= 0) {
        delete next[stallId];
      } else {
        next[stallId] = portions;
      }
      return next;
    });
  };

  return (
    <main>
      <HeroSection
        onStartSimulation={() => {
          setBookingIntent('Kunci Tanggal (DP)');
          onScrollTo('simulasi');
        }}
        onBookTasting={() => {
          setBookingIntent('Food Tasting');
          onScrollTo('simulasi');
        }}
      />

      <BuffetCatalog
        selectedPackageId={selectedPackageId}
        onSelectPackage={handleSelectPackage}
      />

      <FoodStallsSection
        selectedStalls={selectedStalls}
        onUpdateStallPortion={handleUpdateStallPortion}
        onJumpToSimulator={() => onScrollTo('simulasi')}
      />

      <BookingSimulator
        selectedPackageId={selectedPackageId}
        onSelectPackageId={setSelectedPackageId}
        selectedStalls={selectedStalls}
        onUpdateStallPortion={handleUpdateStallPortion}
        bookingIntent={bookingIntent}
        onChangeBookingIntent={setBookingIntent}
      />

      <Footer />
    </main>
  );
};
