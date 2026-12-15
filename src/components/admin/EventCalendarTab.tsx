import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Users,
  Utensils,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useCatering } from '../../context/CateringContext';
import type { CateringOrder, OrderStatus } from '../../types/catering';
import { formatDateID, formatRupiah, toISODate } from '../../utils/format';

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

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const STATUS_BADGE_STYLE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  'Food Tasting': 'bg-sky-100 text-sky-800 border-sky-200',
  'DP Paid': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Pelunasan: 'bg-[#F5ECD1] text-[#7D5E12] border-[#D4AF37]/50',
  Selesai: 'bg-[#1B4332] text-[#FAF8F5] border-[#1B4332]',
};

export const EventCalendarTab: React.FC = () => {
  const { orders } = useCatering();

  // Default to November 2026 (current date in app)
  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 10, // 0-indexed: 10 = Nov
  });
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-28');

  const ordersByDate = useMemo(() => {
    const map: Record<string, CateringOrder[]> = {};
    for (const o of orders) {
      if (!o.eventDate) continue;
      if (!map[o.eventDate]) map[o.eventDate] = [];
      map[o.eventDate].push(o);
    }
    return map;
  }, [orders]);

  const calendarCells = useMemo(() => {
    const first = new Date(viewMonth.year, viewMonth.month, 1);
    const startWeekday = first.getDay();
    const totalDays = new Date(
      viewMonth.year,
      viewMonth.month + 1,
      0
    ).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(new Date(viewMonth.year, viewMonth.month, d));
    }
    return cells;
  }, [viewMonth]);

  const monthEvents = useMemo(() => {
    const prefix = `${viewMonth.year}-${String(viewMonth.month + 1).padStart(
      2,
      '0'
    )}`;
    return orders
      .filter((o) => o.eventDate.startsWith(prefix))
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  }, [orders, viewMonth]);

  const selectedDayEvents = ordersByDate[selectedDate] || [];

  const shiftMonth = (delta: number) => {
    setViewMonth((prev) => {
      const dt = new Date(prev.year, prev.month + delta, 1);
      return { year: dt.getFullYear(), month: dt.getMonth() };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif-luxury text-3xl font-semibold text-[#1B4332]">
            Kalender Event Bulanan
          </h2>
          <p className="text-xs text-[#6B665C]">
            Pantau jadwal resepsi klien, lokasi gedung, jumlah porsi, dan slot
            harian (maks. {BRAND.maxEventsPerDay} event/hari).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setViewMonth({ year: 2026, month: 10 });
              setSelectedDate('2026-11-28');
            }}
            className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:border-[#D4AF37]"
          >
            Nov 2026
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMonth({ year: 2026, month: 11 });
              setSelectedDate('2026-12-05');
            }}
            className="rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] hover:border-[#D4AF37]"
          >
            Des 2026
          </button>

          <div className="flex items-center rounded-full border border-[#1B4332]/20 bg-[#FAF8F5] p-1">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => shiftMonth(-1)}
              className="rounded-full p-1.5 text-[#1B4332] hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center font-serif-luxury text-lg font-semibold text-[#1B4332]">
              {MONTH_NAMES_ID[viewMonth.month]} {viewMonth.year}
            </span>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => shiftMonth(1)}
              className="rounded-full p-1.5 text-[#1B4332] hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Calendar Grid + Day Detail */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Calendar Grid */}
        <div className="overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white p-4 shadow-sm sm:p-6 xl:col-span-8">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#7A7467]">
            {DAY_NAMES.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((dt, idx) => {
              if (!dt) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[82px] rounded-2xl bg-[#FAF8F5]/50 sm:min-h-[104px]"
                  />
                );
              }
              const iso = toISODate(dt);
              const dayOrders = ordersByDate[iso] || [];
              const isFull = dayOrders.length >= BRAND.maxEventsPerDay;
              const isSelected = selectedDate === iso;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`flex min-h-[82px] flex-col rounded-2xl border p-2 text-left transition sm:min-h-[104px] ${
                    isSelected
                      ? 'border-[#1B4332] bg-[#1B4332]/[0.05] ring-2 ring-[#D4AF37]'
                      : isFull
                      ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300'
                      : dayOrders.length > 0
                      ? 'border-[#D4AF37]/50 bg-[#FAF8F5] hover:border-[#1B4332]/40'
                      : 'border-[#F0EAE0] bg-white hover:border-[#DDD5C3]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isSelected
                          ? 'bg-[#1B4332] text-[#FAF8F5]'
                          : 'text-[#1C1B18]'
                      }`}
                    >
                      {dt.getDate()}
                    </span>
                    {isFull && (
                      <span className="hidden items-center gap-0.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-rose-700 sm:inline-flex">
                        <Lock className="h-2.5 w-2.5" />
                        Penuh
                      </span>
                    )}
                  </div>

                  {/* Event chips */}
                  <div className="mt-1.5 w-full space-y-1">
                    {dayOrders.slice(0, 2).map((o) => (
                      <div
                        key={o.id}
                        className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_STYLE[o.status]}`}
                      >
                        <span className="hidden sm:inline">{o.clientName}</span>
                        <span className="sm:hidden">{o.pax}p</span>
                      </div>
                    ))}
                    {dayOrders.length > 2 && (
                      <span className="block text-[10px] font-semibold text-[#7A7467]">
                        +{dayOrders.length - 2} lainnya
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-3xl border border-[#D4AF37]/45 bg-[#1B4332] p-5 text-[#FAF8F5] shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                Detail Tanggal Terpilih
              </span>
              <span className="rounded-full bg-[#122E22] px-3 py-0.5 text-xs font-semibold text-[#E8C868]">
                {selectedDayEvents.length}/{BRAND.maxEventsPerDay} Slot
              </span>
            </div>
            <h3 className="font-serif-luxury mt-1.5 text-2xl font-semibold">
              {formatDateID(selectedDate)}
            </h3>
            <p className="mt-1 text-xs text-[#D5CFC2]">
              Total porsi buffet hari ini:{' '}
              <strong className="text-[#E8C868]">
                {selectedDayEvents.reduce((s, o) => s + o.pax, 0)} pax
              </strong>
            </p>
          </div>

          {selectedDayEvents.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#D8D0BE] bg-white p-8 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-[#C8BEA8]" />
              <p className="mt-3 font-serif-luxury text-xl font-semibold text-[#1B4332]">
                Tidak Ada Acara Terjadwal
              </p>
              <p className="mt-1 text-xs text-[#7A7467]">
                Tanggal ini masih kosong dan tersedia untuk booking klien baru.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDayEvents.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] font-semibold text-[#9A7B2C]">
                        {order.bookingCode}
                      </span>
                      <h4 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                        {order.clientName}
                      </h4>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLE[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2 text-xs text-[#4D4940]">
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                      <span>{order.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                      <span>{order.eventTime}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                      <span>
                        <strong>{order.pax} pax</strong> · {order.packageName}
                      </span>
                    </p>
                    {order.stalls.length > 0 && (
                      <div className="flex items-start gap-2">
                        <Utensils className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
                        <div className="flex flex-wrap gap-1">
                          {order.stalls.map((st) => (
                            <span
                              key={st.stallId}
                              className="rounded-md bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#1B4332] border border-[#ECE6D8]"
                            >
                              {st.stallName} ({st.portions})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#F0EAE0] pt-3 text-xs">
                    <span className="text-[#7A7467]">Nilai Kontrak</span>
                    <span className="font-bold text-[#1B4332]">
                      {formatRupiah(order.totalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Agenda Table */}
      <div className="rounded-3xl border border-[#E5DEC9] bg-white p-5 shadow-sm sm:p-6">
        <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
          Ringkasan Jadwal Bulan {MONTH_NAMES_ID[viewMonth.month]}{' '}
          {viewMonth.year} ({monthEvents.length} Event)
        </h3>

        {monthEvents.length === 0 ? (
          <p className="mt-3 text-sm text-[#7A7467]">
            Belum ada acara terjadwal pada bulan ini.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECE6D8] text-[11px] uppercase tracking-wider text-[#7A7467]">
                  <th className="py-3 pr-4">Tanggal</th>
                  <th className="py-3 pr-4">Klien</th>
                  <th className="py-3 pr-4">Lokasi Gedung</th>
                  <th className="py-3 pr-4">Paket & Porsi</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE6]">
                {monthEvents.map((ev) => (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedDate(ev.eventDate)}
                    className="cursor-pointer transition hover:bg-[#FAF8F5]"
                  >
                    <td className="py-3.5 pr-4 font-semibold text-[#1B4332]">
                      {formatDateID(ev.eventDate)}
                      <span className="block text-[11px] font-normal text-[#7A7467]">
                        {ev.eventTime}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-[#1C1B18]">
                      {ev.clientName}
                      <span className="block font-mono text-[10px] font-normal text-[#9A7B2C]">
                        {ev.bookingCode}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-[#4D4940]">{ev.venue}</td>
                    <td className="py-3.5 pr-4">
                      <span className="font-semibold text-[#1B4332]">
                        {ev.packageName}
                      </span>
                      <span className="block text-[11px] text-[#7A7467]">
                        {ev.pax} pax · {ev.stalls.length} pondokan
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLE[ev.status]}`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right font-bold text-[#1B4332]">
                      {formatRupiah(ev.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
