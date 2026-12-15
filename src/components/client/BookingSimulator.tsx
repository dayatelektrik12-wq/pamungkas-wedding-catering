import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../../config/brand';
import { useCatering } from '../../context/CateringContext';
import type { BookingIntent, CateringOrder } from '../../types/catering';
import {
  formatDateID,
  formatRupiah,
  toISODate,
} from '../../utils/format';

interface BookingSimulatorProps {
  selectedPackageId: string;
  onSelectPackageId: (id: string) => void;
  selectedStalls: Record<string, number>;
  onUpdateStallPortion: (stallId: string, portions: number) => void;
  bookingIntent: BookingIntent;
  onChangeBookingIntent: (intent: BookingIntent) => void;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_HEADERS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const BookingSimulator: React.FC<BookingSimulatorProps> = ({
  selectedPackageId,
  onSelectPackageId,
  selectedStalls,
  onUpdateStallPortion,
  bookingIntent,
  onChangeBookingIntent,
}) => {
  const {
    packages,
    stalls,
    decorAddons,
    getDateBookingCount,
    isDateFull,
    addOrder,
    setRole,
  } = useCatering();

  const selectedPackage =
    packages.find((p) => p.id === selectedPackageId) || packages[0];

  const [pax, setPax] = useState<number>(500);
  const [eventDate, setEventDate] = useState<string>('2026-12-13');
  const [eventTime, setEventTime] = useState<string>('11:00 - 15:00 WIB');
  const [selectedDecorIds, setSelectedDecorIds] = useState<string[]>([
    'decor-rustic-gold',
  ]);

  // Mini availability calendar month state (default Dec 2026 where demo events sit)
  const [calMonth, setCalMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 11, // 0-indexed: 11 = December
  });

  // Booking form fields
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [venue, setVenue] = useState('');
  const [tastingDate, setTastingDate] = useState('2026-12-02');
  const [tastingSession, setTastingSession] = useState('Siang (13:00 WIB)');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CateringOrder | null>(
    null
  );

  const effectivePax = selectedPackage
    ? Math.max(pax, selectedPackage.minPax)
    : pax;
  const belowMinPax = selectedPackage ? pax < selectedPackage.minPax : false;

  const dateBookingCount = eventDate ? getDateBookingCount(eventDate) : 0;
  const dateIsFull = eventDate ? isDateFull(eventDate) : false;

  // Calculations
  const subtotalBuffet = selectedPackage
    ? effectivePax * selectedPackage.pricePerPax
    : 0;

  const chosenStallItems = useMemo(() => {
    return stalls
      .filter((s) => (selectedStalls[s.id] || 0) > 0)
      .map((s) => ({
        stall: s,
        portions: selectedStalls[s.id],
        subtotal: selectedStalls[s.id] * s.pricePerPortion,
      }));
  }, [stalls, selectedStalls]);

  const subtotalStalls = chosenStallItems.reduce(
    (sum, item) => sum + item.subtotal,
    0
  );

  const chosenDecorItems = useMemo(() => {
    return decorAddons.filter((d) => selectedDecorIds.includes(d.id));
  }, [decorAddons, selectedDecorIds]);

  const subtotalDecor = chosenDecorItems.reduce((sum, d) => sum + d.price, 0);

  const totalAmount = subtotalBuffet + subtotalStalls + subtotalDecor;
  const dpAmount = Math.round(totalAmount * BRAND.dpPercentage);

  const totalStallPortions = chosenStallItems.reduce(
    (sum, item) => sum + item.portions,
    0
  );

  const toggleDecor = (decorId: string) => {
    setSelectedDecorIds((prev) =>
      prev.includes(decorId)
        ? prev.filter((id) => id !== decorId)
        : [...prev, decorId]
    );
  };

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calMonth.year, calMonth.month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(calMonth.year, calMonth.month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(calMonth.year, calMonth.month, d));
    }
    return cells;
  }, [calMonth]);

  const shiftMonth = (delta: number) => {
    setCalMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedPackage) {
      setFormError('Silakan pilih paket buffet utama terlebih dahulu.');
      return;
    }
    if (!eventDate) {
      setFormError('Silakan pilih tanggal rencana acara pernikahan.');
      return;
    }
    if (dateIsFull) {
      setFormError(
        `Maaf, kuota acara pada ${formatDateID(eventDate)} sudah PENUH (${BRAND.maxEventsPerDay}/${BRAND.maxEventsPerDay} slot terisi). Silakan pilih tanggal lain yang tersedia.`
      );
      return;
    }
    if (!clientName.trim() || !phone.trim() || !venue.trim()) {
      setFormError(
        'Mohon lengkapi Nama Calon Pengantin, Nomor WhatsApp, dan Rencana Lokasi Gedung.'
      );
      return;
    }

    const created = addOrder({
      clientName: clientName.trim(),
      phone: phone.trim(),
      email: email.trim() || '-',
      venue: venue.trim(),
      eventDate,
      eventTime,
      tastingDate: bookingIntent === 'Food Tasting' ? tastingDate : undefined,
      tastingSession:
        bookingIntent === 'Food Tasting' ? tastingSession : undefined,
      pax: effectivePax,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      packagePricePerPax: selectedPackage.pricePerPax,
      stalls: chosenStallItems.map((item) => ({
        stallId: item.stall.id,
        stallName: item.stall.name,
        portions: item.portions,
        pricePerPortion: item.stall.pricePerPortion,
      })),
      decorAddons: chosenDecorItems.map((d) => ({
        decorId: d.id,
        decorName: d.name,
        price: d.price,
      })),
      subtotalBuffet,
      subtotalStalls,
      subtotalDecor,
      totalAmount,
      dpAmount,
      bookingIntent,
      status: bookingIntent === 'Food Tasting' ? 'Food Tasting' : 'Pending',
      notes: notes.trim() || undefined,
    });

    setConfirmedOrder(created);
    setClientName('');
    setPhone('');
    setEmail('');
    setVenue('');
    setNotes('');
  };

  return (
    <section id="simulasi" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#9A7B2C]">
            <Calculator className="h-4 w-4 text-[#D4AF37]" />
            <span>Kalkulator Interaktif & Reservasi</span>
          </div>
          <h2 className="font-serif-luxury mt-3 text-4xl font-semibold text-[#1B4332] sm:text-5xl">
            Simulasi Paket & Booking Tanggal
          </h2>
          <div className="gold-divider mx-auto mt-4 h-[1.5px] w-28" />
          <p className="mt-4 text-sm leading-relaxed text-[#5C584F] sm:text-base">
            Rancang komposisi jamuan pernikahan Anda secara transparan, cek
            ketersediaan tanggal real-time, lalu ajukan jadwal Food Tasting atau
            kunci tanggal acara dengan DP.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* LEFT: Configurator & Form (7 cols) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Step 1: Jumlah Tamu & Paket Utama */}
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] font-serif-luxury text-lg font-bold text-[#D4AF37]">
                  1
                </span>
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    Jumlah Tamu & Paket Buffet
                  </h3>
                  <p className="text-xs text-[#7A7467]">
                    Sesuaikan estimasi tamu undangan dan pilih tingkatan paket
                  </p>
                </div>
              </div>

              {/* Pax Input + Slider */}
              <div className="mt-6 rounded-2xl border border-[#ECE6D8] bg-[#FAF8F5] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="pax-input"
                    className="flex items-center gap-2 text-sm font-semibold text-[#1B4332]"
                  >
                    <Users className="h-4 w-4 text-[#D4AF37]" />
                    <span>Jumlah Tamu Undangan (Pax)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="pax-input"
                      type="number"
                      min={100}
                      max={3000}
                      step={50}
                      value={pax}
                      onChange={(e) =>
                        setPax(Math.max(100, Number(e.target.value) || 100))
                      }
                      className="w-28 rounded-xl border border-[#D4AF37]/60 bg-white px-3 py-1.5 text-right text-base font-bold text-[#1B4332] focus:border-[#1B4332] focus:outline-none"
                    />
                    <span className="text-xs font-medium text-[#7A7467]">
                      pax
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min={200}
                  max={1500}
                  step={50}
                  value={Math.min(1500, Math.max(200, pax))}
                  onChange={(e) => setPax(Number(e.target.value))}
                  className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#E4DCC8] accent-[#1B4332]"
                />

                <div className="mt-3 flex flex-wrap gap-2">
                  {[300, 400, 500, 700, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPax(preset)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        pax === preset
                          ? 'bg-[#1B4332] text-[#FAF8F5]'
                          : 'border border-[#DDD5C3] bg-white text-[#5C584F] hover:border-[#D4AF37]'
                      }`}
                    >
                      {preset} pax
                    </button>
                  ))}
                </div>

                {belowMinPax && selectedPackage && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Paket <strong>{selectedPackage.name}</strong> memiliki
                      minimal pemesanan{' '}
                      <strong>{selectedPackage.minPax} pax</strong>. Estimasi
                      dihitung berdasarkan minimal {selectedPackage.minPax} pax.
                    </span>
                  </div>
                )}
              </div>

              {/* Package selector cards */}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {packages.map((pkg) => {
                  const active = selectedPackage?.id === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        onSelectPackageId(pkg.id);
                        if (pax < pkg.minPax) setPax(pkg.minPax);
                      }}
                      className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#1B4332] bg-[#1B4332] text-[#FAF8F5] shadow-md'
                          : 'border-[#E5DEC9] bg-[#FAF8F5]/70 text-[#1C1B18] hover:border-[#D4AF37]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-widest ${
                            active ? 'text-[#D4AF37]' : 'text-[#9A7B2C]'
                          }`}
                        >
                          {pkg.tier}
                        </span>
                        {active && (
                          <Check className="h-4 w-4 text-[#D4AF37]" />
                        )}
                      </div>
                      <p className="font-serif-luxury mt-1 text-xl font-semibold">
                        {pkg.name}
                      </p>
                      <p
                        className={`mt-2 text-sm font-bold ${
                          active ? 'text-[#E8C868]' : 'text-[#1B4332]'
                        }`}
                      >
                        {formatRupiah(pkg.pricePerPax)}
                        <span className="text-[11px] font-normal opacity-80">
                          /pax
                        </span>
                      </p>
                      <p
                        className={`mt-1 text-[11px] ${
                          active ? 'text-[#D5CFC2]' : 'text-[#7A7467]'
                        }`}
                      >
                        Min. {pkg.minPax} pax
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Tanggal Acara & Validasi Ketersediaan */}
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] font-serif-luxury text-lg font-bold text-[#D4AF37]">
                  2
                </span>
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    Pilih Tanggal & Cek Ketersediaan
                  </h3>
                  <p className="text-xs text-[#7A7467]">
                    Maksimal {BRAND.maxEventsPerDay} acara per hari demi menjaga
                    kualitas dapur dan pelayanan
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {/* Date Input & Status Card */}
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="event-date"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C584F]"
                    >
                      Tanggal Acara Pernikahan
                    </label>
                    <input
                      id="event-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEventDate(val);
                        if (val) {
                          const [y, m] = val.split('-').map(Number);
                          if (y && m) setCalMonth({ year: y, month: m - 1 });
                        }
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm font-semibold text-[#1B4332] focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="event-time"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C584F]"
                    >
                      Sesi Waktu Resepsi
                    </label>
                    <select
                      id="event-time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#1C1B18] focus:border-[#1B4332] focus:outline-none"
                    >
                      <option value="10:30 - 14:30 WIB">
                        Resepsi Siang (10:30 - 14:30 WIB)
                      </option>
                      <option value="11:00 - 15:00 WIB">
                        Resepsi Siang (11:00 - 15:00 WIB)
                      </option>
                      <option value="18:30 - 21:30 WIB">
                        Resepsi Malam (18:30 - 21:30 WIB)
                      </option>
                      <option value="19:00 - 22:00 WIB">
                        Gala Dinner (19:00 - 22:00 WIB)
                      </option>
                    </select>
                  </div>

                  {/* Live Availability Banner */}
                  {eventDate && (
                    <div
                      className={`rounded-2xl border p-4 ${
                        dateIsFull
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : dateBookingCount > 0
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {dateIsFull ? (
                          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        ) : dateBookingCount > 0 ? (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        ) : (
                          <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                        <div className="text-xs">
                          <p className="font-bold">
                            {dateIsFull
                              ? 'Tanggal Sudah Penuh (Booked)'
                              : dateBookingCount > 0
                              ? `Tersedia Terbatas (Sisa ${BRAND.maxEventsPerDay - dateBookingCount} Slot)`
                              : 'Tanggal Tersedia (2 Slot Kosong)'}
                          </p>
                          <p className="mt-1 opacity-90">
                            {formatDateID(eventDate)}
                          </p>
                          {dateIsFull && (
                            <p className="mt-1.5 font-medium text-rose-700">
                              Silakan pilih tanggal lain bertanda hijau/kuning
                              pada kalender di samping.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mini Availability Calendar */}
                <div className="rounded-2xl border border-[#ECE6D8] bg-[#FAF8F5] p-4">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      aria-label="Bulan sebelumnya"
                      onClick={() => shiftMonth(-1)}
                      className="rounded-lg p-1.5 text-[#1B4332] hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <p className="font-serif-luxury text-lg font-semibold text-[#1B4332]">
                      {MONTH_NAMES_ID[calMonth.month]} {calMonth.year}
                    </p>
                    <button
                      type="button"
                      aria-label="Bulan berikutnya"
                      onClick={() => shiftMonth(1)}
                      className="rounded-lg p-1.5 text-[#1B4332] hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase text-[#7A7467]">
                    {DAY_HEADERS.map((d) => (
                      <div key={d} className="py-1">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1">
                    {calendarDays.map((dt, idx) => {
                      if (!dt) return <div key={`empty-${idx}`} />;
                      const iso = toISODate(dt);
                      const count = getDateBookingCount(iso);
                      const full = count >= BRAND.maxEventsPerDay;
                      const selected = eventDate === iso;

                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setEventDate(iso)}
                          title={
                            full
                              ? `${iso} — Penuh / Booked`
                              : count > 0
                              ? `${iso} — Sisa ${BRAND.maxEventsPerDay - count} slot`
                              : `${iso} — Tersedia`
                          }
                          className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs font-semibold transition ${
                            selected
                              ? 'bg-[#1B4332] text-[#FAF8F5] ring-2 ring-[#D4AF37]'
                              : full
                              ? 'bg-rose-100 text-rose-700 line-through hover:bg-rose-200'
                              : count > 0
                              ? 'bg-amber-100/90 text-amber-900 hover:bg-amber-200'
                              : 'bg-white text-[#1C1B18] hover:bg-[#1B4332]/10'
                          }`}
                        >
                          <span>{dt.getDate()}</span>
                          {!selected && (
                            <span
                              className={`h-1 w-1 rounded-full ${
                                full
                                  ? 'bg-rose-600'
                                  : count > 0
                                  ? 'bg-amber-600'
                                  : 'bg-emerald-600/50'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DEC9] pt-2.5 text-[10px] text-[#5C584F]">
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-600/60" />
                      Tersedia
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Terbatas (1 slot)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      Penuh / Booked
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Menu Pondokan & Dekorasi Catering */}
            <div className="rounded-3xl border border-[#E5DEC9] bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] font-serif-luxury text-lg font-bold text-[#D4AF37]">
                  3
                </span>
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    Menu Pondokan & Dekorasi Catering
                  </h3>
                  <p className="text-xs text-[#7A7467]">
                    Rekomendasi total porsi pondokan: ±60–80% dari jumlah tamu (
                    {Math.round(effectivePax * 0.6)}–
                    {Math.round(effectivePax * 0.8)} porsi)
                  </p>
                </div>
              </div>

              {/* Pondokan Quick Picker */}
              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                    Pilihan Pondokan ({chosenStallItems.length} dipilih ·{' '}
                    {totalStallPortions} porsi)
                  </h4>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {stalls.map((stall) => {
                    const qty = selectedStalls[stall.id] || 0;
                    const active = qty > 0;
                    return (
                      <div
                        key={stall.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                          active
                            ? 'border-[#D4AF37] bg-[#FAF8F5]'
                            : 'border-[#ECE6D8] bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#1B4332]">
                            {stall.name}
                          </p>
                          <p className="text-[11px] text-[#7A7467]">
                            {formatRupiah(stall.pricePerPortion)} / porsi
                          </p>
                        </div>

                        {!active ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStallPortion(stall.id, stall.minPortion)
                            }
                            className="shrink-0 rounded-full border border-[#1B4332]/25 px-3 py-1 text-[11px] font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                          >
                            + Pilih
                          </button>
                        ) : (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              aria-label="Kurangi"
                              onClick={() => {
                                const next = qty - 50;
                                onUpdateStallPortion(
                                  stall.id,
                                  next < stall.minPortion ? 0 : next
                                );
                              }}
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#1B4332]/25 bg-white text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                            >
                              {qty <= stall.minPortion ? (
                                <Trash2 className="h-3 w-3" />
                              ) : (
                                <Minus className="h-3 w-3" />
                              )}
                            </button>
                            <span className="w-10 text-center text-xs font-bold text-[#1B4332]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Tambah"
                              onClick={() =>
                                onUpdateStallPortion(stall.id, qty + 50)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1B4332] text-white"
                            >
                              <Plus className="h-3 w-3 text-[#D4AF37]" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Decor Add-ons */}
              <div className="mt-6 border-t border-[#F0EAE0] pt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                  Tambahan Dekorasi Catering
                </h4>
                <div className="mt-3 space-y-2.5">
                  {decorAddons.map((decor) => {
                    const checked = selectedDecorIds.includes(decor.id);
                    return (
                      <button
                        key={decor.id}
                        type="button"
                        onClick={() => toggleDecor(decor.id)}
                        className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                          checked
                            ? 'border-[#1B4332] bg-[#1B4332]/[0.04]'
                            : 'border-[#ECE6D8] bg-white hover:border-[#D4AF37]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              checked
                                ? 'border-[#1B4332] bg-[#1B4332] text-[#D4AF37]'
                                : 'border-[#CFC6B2] bg-white'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-[#1B4332]">
                                {decor.name}
                              </p>
                              {decor.badge && (
                                <span className="rounded-full bg-[#F5ECD1] px-2 py-0.5 text-[10px] font-bold text-[#8A6D23]">
                                  {decor.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#6B665C]">
                              {decor.description}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-[#1B4332]">
                          {formatRupiah(decor.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 4: Form Pengajuan Food Tasting / Kunci Tanggal (DP) */}
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-[#D4AF37]/50 bg-white p-6 shadow-md sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37] font-serif-luxury text-lg font-bold text-[#122E22]">
                  4
                </span>
                <div>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                    Ajukan Jadwal atau Kunci Tanggal Acara
                  </h3>
                  <p className="text-xs text-[#7A7467]">
                    Data pemesanan langsung masuk ke kalender & sistem tim kami
                  </p>
                </div>
              </div>

              {/* Intent Switch Tabs */}
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#F3EFE6] p-1.5">
                {(
                  ['Food Tasting', 'Kunci Tanggal (DP)'] as BookingIntent[]
                ).map((mode) => {
                  const active = bookingIntent === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onChangeBookingIntent(mode)}
                      className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                          : 'text-[#5C584F] hover:text-[#1B4332]'
                      }`}
                    >
                      {mode === 'Food Tasting'
                        ? 'Booking Food Tasting'
                        : 'Kunci Tanggal Acara (DP)'}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#4D4940]">
                    Nama Calon Pengantin *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Laras & Aditya"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D4940]">
                    Nomor WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 0812-9000-1234"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D4940]">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4D4940]">
                    Rencana Gedung / Venue *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Hotel Mulia / Balai Sudirman"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>

                {bookingIntent === 'Food Tasting' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#4D4940]">
                        Preferensi Tanggal Food Tasting
                      </label>
                      <input
                        type="date"
                        value={tastingDate}
                        onChange={(e) => setTastingDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4D4940]">
                        Sesi Tasting (Lounge Kemang)
                      </label>
                      <select
                        value={tastingSession}
                        onChange={(e) => setTastingSession(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      >
                        <option value="Pagi (10:30 WIB)">Pagi (10:30 WIB)</option>
                        <option value="Siang (13:00 WIB)">Siang (13:00 WIB)</option>
                        <option value="Sore (16:00 WIB)">Sore (16:00 WIB)</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4D4940]">
                    Catatan Khusus / Permintaan Menu
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Request menu bebas kacang, tema adat Jawa modern, atau tambahan porsi keluarga VIP..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#DDD5C3] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={dateIsFull}
                className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold tracking-wide transition-all ${
                  dateIsFull
                    ? 'cursor-not-allowed bg-[#D6D0C4] text-[#7A7467]'
                    : 'bg-[#1B4332] text-[#FAF8F5] shadow-lg shadow-[#1B4332]/20 hover:bg-[#122E22]'
                }`}
              >
                <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                <span>
                  {dateIsFull
                    ? 'Tanggal Penuh — Pilih Tanggal Lain'
                    : bookingIntent === 'Food Tasting'
                    ? 'Konfirmasi Jadwal Food Tasting'
                    : `Ajukan Kunci Tanggal (Estimasi DP ${formatRupiah(dpAmount)})`}
                </span>
              </button>
            </form>
          </div>

          {/* RIGHT: Sticky Luxury Summary Card (5 cols) */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 overflow-hidden rounded-3xl border border-[#D4AF37]/45 bg-[#1B4332] text-[#FAF8F5] shadow-2xl shadow-[#1B4332]/20">
              <div className="border-b border-[#D4AF37]/25 bg-[#122E22]/60 px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                    Ringkasan Estimasi Biaya
                  </span>
                  <span className="rounded-full border border-[#D4AF37]/40 bg-[#1B4332] px-3 py-0.5 text-[11px] font-medium text-[#E8C868]">
                    Real-Time
                  </span>
                </div>
                <h3 className="font-serif-luxury mt-1 text-3xl font-semibold text-[#FAF8F5]">
                  {selectedPackage?.name || 'Paket Pernikahan'}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D5CFC2]">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {effectivePax} pax
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {eventDate ? formatDateID(eventDate) : 'Belum dipilih'}
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-6 text-sm">
                {/* Buffet Line */}
                <div className="flex items-start justify-between gap-3 border-b border-[#FAF8F5]/12 pb-3.5">
                  <div>
                    <p className="font-semibold text-[#FAF8F5]">
                      Paket Buffet {selectedPackage?.tier}
                    </p>
                    <p className="text-xs text-[#C7C0B0]">
                      {effectivePax} pax ×{' '}
                      {formatRupiah(selectedPackage?.pricePerPax || 0)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#FAF8F5]">
                    {formatRupiah(subtotalBuffet)}
                  </span>
                </div>

                {/* Pondokan Lines */}
                <div className="border-b border-[#FAF8F5]/12 pb-3.5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#FAF8F5]">
                      Menu Pondokan ({chosenStallItems.length})
                    </p>
                    <span className="font-semibold text-[#FAF8F5]">
                      {formatRupiah(subtotalStalls)}
                    </span>
                  </div>
                  {chosenStallItems.length === 0 ? (
                    <p className="mt-1.5 text-xs italic text-[#AFA898]">
                      Belum ada pondokan dipilih (opsional)
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {chosenStallItems.map((item) => (
                        <li
                          key={item.stall.id}
                          className="flex items-center justify-between text-xs text-[#D5CFC2]"
                        >
                          <span className="truncate pr-2">
                            {item.stall.name} ({item.portions} porsi)
                          </span>
                          <span className="shrink-0">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Decor Lines */}
                <div className="border-b border-[#FAF8F5]/12 pb-3.5">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#FAF8F5]">
                      Tambahan Dekorasi ({chosenDecorItems.length})
                    </p>
                    <span className="font-semibold text-[#FAF8F5]">
                      {formatRupiah(subtotalDecor)}
                    </span>
                  </div>
                  {chosenDecorItems.length === 0 ? (
                    <p className="mt-1.5 text-xs italic text-[#AFA898]">
                      Menggunakan dekorasi standar paket
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {chosenDecorItems.map((d) => (
                        <li
                          key={d.id}
                          className="flex items-center justify-between text-xs text-[#D5CFC2]"
                        >
                          <span className="truncate pr-2">{d.name}</span>
                          <span className="shrink-0">
                            {formatRupiah(d.price)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Total */}
                <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#122E22]/75 p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#D5CFC2]">
                      Estimasi Total Biaya
                    </span>
                    <span className="font-serif-luxury text-3xl font-bold text-[#E8C868]">
                      {formatRupiah(totalAmount)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#D4AF37]/20 pt-3 text-xs">
                    <span className="text-[#C7C0B0]">
                      Estimasi DP Pengunci Tanggal (20%)
                    </span>
                    <span className="font-bold text-[#FAF8F5]">
                      {formatRupiah(dpAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#FAF8F5]/8 p-3 text-[11px] leading-relaxed text-[#D5CFC2]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" />
                  <span>
                    Harga sudah termasuk peralatan chafing dish elegan, tim
                    pramusaji berseragam, dan pengiriman area Jabodetabek.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#122E22]/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#D4AF37]/60 bg-[#FAF8F5] shadow-2xl">
            <button
              type="button"
              aria-label="Tutup modal"
              onClick={() => setConfirmedOrder(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-[#5C584F] hover:bg-[#1B4332]/10"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="bg-[#1B4332] px-6 py-7 text-center text-[#FAF8F5]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37] bg-[#122E22] text-[#D4AF37]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                Invoice & Bukti Reservasi · {BRAND.name}
              </p>
              <h3 className="font-serif-luxury mt-1 text-3xl font-semibold">
                Terima Kasih, {confirmedOrder.clientName}
              </h3>
              <p className="mt-2 inline-block rounded-full bg-[#122E22] px-4 py-1 text-xs font-mono font-semibold text-[#E8C868]">
                Kode Booking: {confirmedOrder.bookingCode}
              </p>
            </div>

            <div className="space-y-3 p-6 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-4 text-xs">
                <div>
                  <span className="text-[#7A7467]">Jenis Pengajuan</span>
                  <p className="mt-0.5 font-semibold text-[#1B4332]">
                    {confirmedOrder.bookingIntent}
                  </p>
                </div>
                <div>
                  <span className="text-[#7A7467]">Status Pesanan</span>
                  <p className="mt-0.5 font-semibold text-[#9A7B2C]">
                    {confirmedOrder.status}
                  </p>
                </div>
                <div>
                  <span className="text-[#7A7467]">Tanggal Acara</span>
                  <p className="mt-0.5 font-semibold text-[#1C1B18]">
                    {formatDateID(confirmedOrder.eventDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[#7A7467]">Paket & Tamu</span>
                  <p className="mt-0.5 font-semibold text-[#1C1B18]">
                    {confirmedOrder.packageName} ({confirmedOrder.pax} pax)
                  </p>
                </div>
                <div className="col-span-2 border-t border-[#F0EAE0] pt-2.5 flex items-center justify-between">
                  <span className="text-[#7A7467]">Total Estimasi</span>
                  <span className="font-serif-luxury text-xl font-bold text-[#1B4332]">
                    {formatRupiah(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <p className="text-center text-xs text-[#5C584F]">
                Wedding Concierge <strong>{BRAND.name}</strong> akan segera
                menghubungi Anda melalui WhatsApp{' '}
                <strong>{confirmedOrder.phone}</strong>. Pesanan ini juga sudah
                otomatis tersinkronisasi ke Dashboard Admin.
              </p>

              <a
                href={buildWhatsAppUrl(
                  `Halo ${BRAND.name}, saya ${confirmedOrder.clientName} telah mengajukan reservasi ${confirmedOrder.bookingIntent} dengan Kode Booking ${confirmedOrder.bookingCode}.\n\nDetail Acara:\n- Tanggal: ${formatDateID(confirmedOrder.eventDate)}\n- Lokasi: ${confirmedOrder.venue}\n- Paket: ${confirmedOrder.packageName} (${confirmedOrder.pax} pax)\n- Estimasi Total: ${formatRupiah(confirmedOrder.totalAmount)}\n\nMohon konfirmasi lebih lanjut. Terima kasih.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF37] px-5 py-3 text-xs font-bold text-[#122E22] shadow-sm transition hover:bg-[#E2BE4C]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Kirim Konfirmasi ke WhatsApp {BRAND.name}</span>
              </a>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="flex-1 rounded-full border border-[#1B4332]/25 px-5 py-3 text-xs font-semibold text-[#1B4332] hover:bg-[#1B4332]/5"
                >
                  Kembali ke Katalog
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setRole('admin');
                  }}
                  className="flex-1 rounded-full bg-[#1B4332] px-5 py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#122E22]"
                >
                  Lihat di Dashboard Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
