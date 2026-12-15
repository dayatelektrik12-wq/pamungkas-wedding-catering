export const BRAND = {
  /** Nama brand catering */
  name: 'Pamungkas Wedding Catering',
  shortName: 'Pamungkas',
  subtitle: 'Haute Cuisine & Royal Bridal Banquet',
  tagline: 'Merangkai Cita Rasa Abadi untuk Hari Paling Bermakna',
  phone: '+62 812-8890-4500',
  whatsappNumber: '6281288904500',
  email: 'concierge@pamungkascatering.id',
  address: 'Jl. Kemang Raya No. 88, Jakarta Selatan',
  instagram: '@pamungkas.weddingcatering',
  maxEventsPerDay: 2,
  dpPercentage: 0.2, // 20% Down Payment
};

export function buildWhatsAppUrl(message: string, targetNumber?: string): string {
  const digits = (targetNumber || BRAND.whatsappNumber).replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
