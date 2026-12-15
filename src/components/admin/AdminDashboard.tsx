import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChefHat,
  ClipboardList,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useCatering } from '../../context/CateringContext';
import { formatNumber, formatRupiah } from '../../utils/format';
import { EventCalendarTab } from './EventCalendarTab';
import { KitchenSheetTab } from './KitchenSheetTab';
import { MenuCrudTab } from './MenuCrudTab';
import { OrdersManagementTab } from './OrdersManagementTab';

type AdminTab = 'calendar' | 'orders' | 'kitchen' | 'crud';

const NAV_ITEMS: {
  id: AdminTab;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'calendar',
    label: 'Kalender Event',
    desc: 'Jadwal bulanan & gedung',
    icon: CalendarDays,
  },
  {
    id: 'orders',
    label: 'Manajemen Pesanan',
    desc: 'Status DP hingga Selesai',
    icon: ClipboardList,
  },
  {
    id: 'kitchen',
    label: 'Rekap Dapur',
    desc: 'Kitchen Sheet & bahan baku',
    icon: ChefHat,
  },
  {
    id: 'crud',
    label: 'CRUD Menu & Paket',
    desc: 'Harga, menu & foto',
    icon: UtensilsCrossed,
  },
];

export const AdminDashboard: React.FC = () => {
  const { orders, resetDemoData } = useCatering();
  const [activeTab, setActiveTab] = useState<AdminTab>('calendar');

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Selesai');
    const confirmedRevenue = orders
      .filter((o) => o.status === 'DP Paid' || o.status === 'Pelunasan' || o.status === 'Selesai')
      .reduce((s, o) => s + o.totalAmount, 0);
    const totalPaxBooked = orders
      .filter((o) => o.status !== 'Selesai')
      .reduce((s, o) => s + o.pax, 0);
    const tastingQueue = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Food Tasting'
    ).length;

    return {
      activeCount: activeOrders.length,
      confirmedRevenue,
      totalPaxBooked,
      tastingQueue,
    };
  }, [orders]);

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#FAF8F5]">
      {/* Admin Top Banner */}
      <div className="no-print emerald-pattern border-b border-[#D4AF37]/30 text-[#FAF8F5]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                <ShieldCheck className="h-4 w-4" />
                <span>Admin & Operasional Suite</span>
              </div>
              <h1 className="font-serif-luxury mt-1 text-3xl font-semibold sm:text-4xl">
                Dashboard Operasional {BRAND.shortName}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset semua data pesanan dan menu kembali ke data demo awal?'
                  )
                ) {
                  resetDemoData();
                }
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#D4AF37]/40 bg-[#122E22]/70 px-4 py-2 text-xs font-semibold text-[#E8C868] transition hover:bg-[#122E22] md:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Data Demo</span>
            </button>
          </div>

          {/* KPI Cards */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#122E22]/65 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs text-[#C7C0B0]">
                <span>Pesanan Aktif</span>
                <ClipboardList className="h-4 w-4 text-[#D4AF37]" />
              </div>
              <p className="font-serif-luxury mt-1 text-3xl font-bold text-[#FAF8F5]">
                {stats.activeCount} Event
              </p>
              <p className="mt-0.5 text-[11px] text-[#E8C868]">
                {stats.tastingQueue} menunggu konfirmasi / tasting
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#122E22]/65 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs text-[#C7C0B0]">
                <span>Total Porsi Terjadwal</span>
                <Users className="h-4 w-4 text-[#D4AF37]" />
              </div>
              <p className="font-serif-luxury mt-1 text-3xl font-bold text-[#FAF8F5]">
                {formatNumber(stats.totalPaxBooked, 0)} pax
              </p>
              <p className="mt-0.5 text-[11px] text-[#D5CFC2]">
                Untuk seluruh acara mendatang
              </p>
            </div>

            <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#122E22]/65 p-4 backdrop-blur-sm sm:col-span-2">
              <div className="flex items-center justify-between text-xs text-[#C7C0B0]">
                <span>Nilai Kontrak Terkonfirmasi (DP Paid / Pelunasan / Selesai)</span>
                <TrendingUp className="h-4 w-4 text-[#D4AF37]" />
              </div>
              <p className="font-serif-luxury mt-1 text-3xl font-bold text-[#E8C868]">
                {formatRupiah(stats.confirmedRevenue)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#D5CFC2]">
                Sinkron otomatis dari setiap perubahan status pesanan
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Workspace Body: Responsive Navigation + Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs Navigation */}
        <div className="no-print mb-7 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#1B4332] bg-[#1B4332] text-[#FAF8F5] shadow-md'
                    : 'border-[#E5DEC9] bg-white text-[#1C1B18] hover:border-[#D4AF37]'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-[#D4AF37] text-[#122E22]'
                      : 'bg-[#FAF8F5] text-[#1B4332] border border-[#ECE6D8]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{item.label}</p>
                  <p
                    className={`truncate text-[11px] ${
                      active ? 'text-[#D5CFC2]' : 'text-[#7A7467]'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Module */}
        {activeTab === 'calendar' && <EventCalendarTab />}
        {activeTab === 'orders' && <OrdersManagementTab />}
        {activeTab === 'kitchen' && <KitchenSheetTab />}
        {activeTab === 'crud' && <MenuCrudTab />}
      </div>
    </div>
  );
};
