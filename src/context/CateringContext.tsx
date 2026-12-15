import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BRAND } from '../config/brand';
import {
  INITIAL_BUFFET_PACKAGES,
  INITIAL_DECOR_ADDONS,
  INITIAL_FOOD_STALLS,
  INITIAL_ORDERS,
} from '../data/initialData';
import type {
  BuffetPackage,
  CateringOrder,
  DecorAddon,
  FoodStall,
  OrderStatus,
  UserRole,
} from '../types/catering';

const STORAGE_KEY = 'pamungkas_wedding_catering_v1';

interface StoredState {
  packages: BuffetPackage[];
  stalls: FoodStall[];
  decorAddons: DecorAddon[];
  orders: CateringOrder[];
}

interface CateringContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  packages: BuffetPackage[];
  stalls: FoodStall[];
  decorAddons: DecorAddon[];
  orders: CateringOrder[];
  // Date availability helpers
  getDateBookingCount: (isoDate: string) => number;
  isDateFull: (isoDate: string) => boolean;
  bookedDateCounts: Record<string, number>;
  // Order actions
  addOrder: (order: Omit<CateringOrder, 'id' | 'bookingCode' | 'createdAt'>) => CateringOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderNotes: (orderId: string, notes: string) => void;
  deleteOrder: (orderId: string) => void;
  // Package CRUD
  savePackage: (pkg: BuffetPackage) => void;
  deletePackage: (pkgId: string) => void;
  // Stall CRUD
  saveStall: (stall: FoodStall) => void;
  deleteStall: (stallId: string) => void;
  // Decor CRUD
  saveDecorAddon: (decor: DecorAddon) => void;
  deleteDecorAddon: (decorId: string) => void;
  // Utility
  resetDemoData: () => void;
}

const CateringContext = createContext<CateringContextValue | undefined>(undefined);

function normalizeAssetPath(url: string): string {
  if (typeof url === 'string' && url.startsWith('/images/')) {
    return `.${url}`;
  }
  return url;
}

function loadInitialState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      if (
        Array.isArray(parsed.packages) &&
        Array.isArray(parsed.stalls) &&
        Array.isArray(parsed.orders)
      ) {
        return {
          packages: parsed.packages.map((p) => ({
            ...p,
            image: normalizeAssetPath(p.image),
          })),
          stalls: parsed.stalls.map((s) => ({
            ...s,
            image: normalizeAssetPath(s.image),
          })),
          decorAddons: Array.isArray(parsed.decorAddons)
            ? parsed.decorAddons
            : INITIAL_DECOR_ADDONS,
          orders: parsed.orders,
        };
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return {
    packages: INITIAL_BUFFET_PACKAGES,
    stalls: INITIAL_FOOD_STALLS,
    decorAddons: INITIAL_DECOR_ADDONS,
    orders: INITIAL_ORDERS,
  };
}

export const CateringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('client');
  const [state, setState] = useState<StoredState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const bookedDateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const order of state.orders) {
      if (!order.eventDate) continue;
      counts[order.eventDate] = (counts[order.eventDate] || 0) + 1;
    }
    return counts;
  }, [state.orders]);

  const getDateBookingCount = (isoDate: string) => bookedDateCounts[isoDate] || 0;
  const isDateFull = (isoDate: string) =>
    getDateBookingCount(isoDate) >= BRAND.maxEventsPerDay;

  const addOrder: CateringContextValue['addOrder'] = (orderData) => {
    const now = new Date();
    const randomSuffix = String(Math.floor(1000 + Math.random() * 9000));
    const newOrder: CateringOrder = {
      ...orderData,
      id: `ord-${Date.now()}`,
      bookingCode: `PWC-${now.getFullYear()}-${randomSuffix}`,
      createdAt: now.toISOString(),
    };
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
    }));
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
  };

  const updateOrderNotes = (orderId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, notes } : o)),
    }));
  };

  const deleteOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId),
    }));
  };

  const savePackage = (pkg: BuffetPackage) => {
    setState((prev) => {
      const exists = prev.packages.some((p) => p.id === pkg.id);
      return {
        ...prev,
        packages: exists
          ? prev.packages.map((p) => (p.id === pkg.id ? pkg : p))
          : [...prev.packages, pkg],
      };
    });
  };

  const deletePackage = (pkgId: string) => {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.filter((p) => p.id !== pkgId),
    }));
  };

  const saveStall = (stall: FoodStall) => {
    setState((prev) => {
      const exists = prev.stalls.some((s) => s.id === stall.id);
      return {
        ...prev,
        stalls: exists
          ? prev.stalls.map((s) => (s.id === stall.id ? stall : s))
          : [...prev.stalls, stall],
      };
    });
  };

  const deleteStall = (stallId: string) => {
    setState((prev) => ({
      ...prev,
      stalls: prev.stalls.filter((s) => s.id !== stallId),
    }));
  };

  const saveDecorAddon = (decor: DecorAddon) => {
    setState((prev) => {
      const exists = prev.decorAddons.some((d) => d.id === decor.id);
      return {
        ...prev,
        decorAddons: exists
          ? prev.decorAddons.map((d) => (d.id === decor.id ? decor : d))
          : [...prev.decorAddons, decor],
      };
    });
  };

  const deleteDecorAddon = (decorId: string) => {
    setState((prev) => ({
      ...prev,
      decorAddons: prev.decorAddons.filter((d) => d.id !== decorId),
    }));
  };

  const resetDemoData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors on restricted file:// origins
    }
    setState({
      packages: INITIAL_BUFFET_PACKAGES,
      stalls: INITIAL_FOOD_STALLS,
      decorAddons: INITIAL_DECOR_ADDONS,
      orders: INITIAL_ORDERS,
    });
  };

  return (
    <CateringContext.Provider
      value={{
        role,
        setRole,
        packages: state.packages,
        stalls: state.stalls,
        decorAddons: state.decorAddons,
        orders: state.orders,
        getDateBookingCount,
        isDateFull,
        bookedDateCounts,
        addOrder,
        updateOrderStatus,
        updateOrderNotes,
        deleteOrder,
        savePackage,
        deletePackage,
        saveStall,
        deleteStall,
        saveDecorAddon,
        deleteDecorAddon,
        resetDemoData,
      }}
    >
      {children}
    </CateringContext.Provider>
  );
};

export function useCatering() {
  const ctx = useContext(CateringContext);
  if (!ctx) {
    throw new Error('useCatering must be used within a CateringProvider');
  }
  return ctx;
}
