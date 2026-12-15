import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../../config/brand';
import { useCatering } from '../../context/CateringContext';
import { ORDER_STATUS_FLOW, type OrderStatus } from '../../types/catering';
import { formatDateID, formatRupiah } from '../../utils/format';
import { STATUS_BADGE_STYLE } from './EventCalendarTab';

export const OrdersManagementTab: React.FC = () => {
  const { orders, updateOrderStatus, updateOrderNotes, deleteOrder } =
    useCatering();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>(
    'Semua'
  );
  const [expandedId, setExpandedId] = useState<string | null>(
    orders[0]?.id || null
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (statusFilter !== 'Semua' && o.status !== statusFilter) return false;
        if (!q) return true;
        return (
          o.clientName.toLowerCase().includes(q) ||
          o.bookingCode.toLowerCase().includes(q) ||
          o.venue.toLowerCase().includes(q) ||
          o.packageName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  }, [orders, search, statusFilter]);

  const countByStatus = useMemo(() => {
    const counts: Record<string, number> = { Semua: orders.length };
    for (const s of ORDER_STATUS_FLOW) counts[s] = 0;
    for (const o of orders) counts[o.status] = (counts[o.status] || 0) + 1;
    return counts;
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif-luxury text-3xl font-semibold text-[#1B4332]">
              Manajemen Pesanan Klien
            </h2>
            <p className="text-xs text-[#6B665C]">
              Kelola progres setiap pesanan mulai dari Pending → Food Tasting →
              DP Paid → Pelunasan → Selesai.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8577]" />
            <input
              type="text"
              placeholder="Cari klien, kode, gedung..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-[#DDD5C3] bg-[#FAF8F5] py-2 pl-10 pr-4 text-xs text-[#1C1B18] focus:border-[#1B4332] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(['Semua', ...ORDER_STATUS_FLOW] as ('Semua' | OrderStatus)[]).map(
            (st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#1B4332] text-[#FAF8F5] shadow-sm'
                      : 'border border-[#E5DEC9] bg-[#FAF8F5] text-[#5C584F] hover:border-[#D4AF37]'
                  }`}
                >
                  <span>{st}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      active
                        ? 'bg-[#D4AF37] text-[#122E22]'
                        : 'bg-white text-[#7A7467]'
                    }`}
                  >
                    {countByStatus[st] || 0}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#D8D0BE] bg-white p-10 text-center text-sm text-[#7A7467]">
            Tidak ada pesanan yang cocok dengan filter pencarian.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const currentIdx = ORDER_STATUS_FLOW.indexOf(order.status);
            const nextStatus =
              currentIdx < ORDER_STATUS_FLOW.length - 1
                ? ORDER_STATUS_FLOW[currentIdx + 1]
                : null;
            const isExpanded = expandedId === order.id;

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-3xl border border-[#E5DEC9] bg-white shadow-sm transition hover:border-[#D4AF37]/70"
              >
                {/* Top Summary Bar */}
                <div className="p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#9A7B2C]">
                          {order.bookingCode}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLE[order.status]}`}
                        >
                          {order.status}
                        </span>
                        <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-medium text-[#6B665C] border border-[#ECE6D8]">
                          {order.bookingIntent}
                        </span>
                      </div>

                      <h3 className="font-serif-luxury text-2xl font-semibold text-[#1B4332]">
                        {order.clientName}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C584F]">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                          {formatDateID(order.eventDate)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
                          {order.venue}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                          {order.packageName} ({order.pax} pax)
                        </span>
                      </div>
                    </div>

                    {/* Right actions */}
                    <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                      <div className="mr-2 text-left lg:text-right">
                        <p className="text-[11px] text-[#7A7467]">
                          Total Kontrak
                        </p>
                        <p className="font-serif-luxury text-2xl font-bold text-[#1B4332]">
                          {formatRupiah(order.totalAmount)}
                        </p>
                      </div>

                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, nextStatus)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-4 py-2 text-xs font-semibold text-[#FAF8F5] shadow-sm transition hover:bg-[#122E22]"
                        >
                          <span>Lanjut: {nextStatus}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : order.id)
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C3] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#1B4332] hover:border-[#D4AF37]"
                      >
                        <span>{isExpanded ? 'Tutup' : 'Detail'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Interactive 5-Step Status Pipeline */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#F3EFE6] pt-4">
                    <span className="mr-2 text-[11px] font-semibold uppercase tracking-wider text-[#7A7467]">
                      Alur Status:
                    </span>
                    {ORDER_STATUS_FLOW.map((step, idx) => {
                      const isCurrent = order.status === step;
                      const isPassed = idx < currentIdx;
                      return (
                        <React.Fragment key={step}>
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(order.id, step)}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                              isCurrent
                                ? 'bg-[#D4AF37] text-[#122E22] shadow-sm ring-2 ring-[#1B4332]/20'
                                : isPassed
                                ? 'bg-[#1B4332]/12 text-[#1B4332] hover:bg-[#1B4332]/20'
                                : 'bg-[#FAF8F5] text-[#8C8577] hover:bg-[#EFECE4] hover:text-[#1B4332]'
                            }`}
                          >
                            {step}
                          </button>
                          {idx < ORDER_STATUS_FLOW.length - 1 && (
                            <span className="text-[#CFC6B2]">→</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Expanded Detail Panel */}
                {isExpanded && (
                  <div className="border-t border-[#ECE6D8] bg-[#FAF8F5]/80 p-5">
                    <div className="grid gap-5 md:grid-cols-3">
                      {/* Client Info */}
                      <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 text-xs">
                        <h4 className="font-bold uppercase tracking-wider text-[#1B4332]">
                          Kontak & Jadwal
                        </h4>
                        <div className="mt-3 space-y-2 text-[#4D4940]">
                          <p className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 text-[#D4AF37]" />
                            <span>{order.phone}</span>
                          </p>
                          <p>Email: {order.email}</p>
                          <p>Waktu Acara: {order.eventTime}</p>
                          {order.tastingDate && (
                            <p className="rounded-lg bg-sky-50 px-2.5 py-1.5 font-medium text-sky-900">
                              Food Tasting: {formatDateID(order.tastingDate)} ·{' '}
                              {order.tastingSession}
                            </p>
                          )}
                          <a
                            href={buildWhatsAppUrl(
                              `Halo Kak ${order.clientName}, kami dari tim ${BRAND.name} mengonfirmasi pesanan dengan Kode Booking ${order.bookingCode} (${order.packageName} - ${order.pax} pax) untuk acara tanggal ${formatDateID(order.eventDate)}. Status saat ini: ${order.status}.`,
                              order.phone
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B4332] px-3 py-1.5 text-[11px] font-semibold text-[#FAF8F5] hover:bg-[#122E22]"
                          >
                            <MessageCircle className="h-3.5 w-3.5 text-[#D4AF37]" />
                            <span>WhatsApp Klien</span>
                          </a>
                        </div>
                      </div>

                      {/* Menu & Stalls */}
                      <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 text-xs">
                        <h4 className="font-bold uppercase tracking-wider text-[#1B4332]">
                          Komposisi Menu & Dekorasi
                        </h4>
                        <div className="mt-3 space-y-2">
                          <div className="flex justify-between">
                            <span className="font-semibold text-[#1C1B18]">
                              {order.packageName} ({order.pax} pax)
                            </span>
                            <span>{formatRupiah(order.subtotalBuffet)}</span>
                          </div>
                          {order.stalls.map((st) => (
                            <div
                              key={st.stallId}
                              className="flex justify-between text-[#5C584F]"
                            >
                              <span>
                                {st.stallName} × {st.portions}
                              </span>
                              <span>
                                {formatRupiah(st.portions * st.pricePerPortion)}
                              </span>
                            </div>
                          ))}
                          {order.decorAddons.map((d) => (
                            <div
                              key={d.decorId}
                              className="flex justify-between text-[#5C584F]"
                            >
                              <span className="pr-2">{d.decorName}</span>
                              <span className="shrink-0">
                                {formatRupiah(d.price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Financials & Notes */}
                      <div className="rounded-2xl border border-[#ECE6D8] bg-white p-4 text-xs">
                        <h4 className="font-bold uppercase tracking-wider text-[#1B4332]">
                          Pembayaran & Catatan
                        </h4>
                        <div className="mt-3 space-y-1.5">
                          <div className="flex justify-between">
                            <span className="text-[#7A7467]">Total Biaya</span>
                            <span className="font-bold text-[#1B4332]">
                              {formatRupiah(order.totalAmount)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#7A7467]">
                              Nilai DP (20%)
                            </span>
                            <span className="font-semibold text-emerald-700">
                              {formatRupiah(order.dpAmount)}
                            </span>
                          </div>
                          <div className="flex justify-between border-t border-[#F0EAE0] pt-1.5">
                            <span className="text-[#7A7467]">
                              Sisa Pelunasan
                            </span>
                            <span className="font-bold text-[#9A7B2C]">
                              {formatRupiah(order.totalAmount - order.dpAmount)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3">
                          <label className="text-[11px] font-semibold text-[#5C584F]">
                            Catatan Operasional:
                          </label>
                          <textarea
                            rows={2}
                            value={order.notes || ''}
                            onChange={(e) =>
                              updateOrderNotes(order.id, e.target.value)
                            }
                            placeholder="Tambah catatan tim kitchen / WO..."
                            className="mt-1 w-full rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] px-3 py-1.5 text-xs focus:border-[#1B4332] focus:outline-none"
                          />
                        </div>

                        <div className="mt-3 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Hapus pesanan ${order.clientName} (${order.bookingCode})?`
                                )
                              ) {
                                deleteOrder(order.id);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus Pesanan</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
