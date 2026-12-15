export type UserRole = 'client' | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Food Tasting'
  | 'DP Paid'
  | 'Pelunasan'
  | 'Selesai';

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Pending',
  'Food Tasting',
  'DP Paid',
  'Pelunasan',
  'Selesai',
];

export type IngredientCategory =
  | 'Protein & Daging'
  | 'Karbohidrat & Pokok'
  | 'Sayuran & Bumbu'
  | 'Bakery & Dairy'
  | 'Dessert & Minuman';

export interface IngredientSpec {
  name: string;
  unit: string;
  /** Quantity required per 100 pax (for buffet) or per 100 portions (for stall) */
  qtyPer100: number;
  category: IngredientCategory;
}

export interface BuffetMenuSections {
  appetizer: string[];
  mainCourse: string[];
  dessert: string[];
  beverages: string[];
}

export interface BuffetPackage {
  id: string;
  tier: 'Silver' | 'Gold' | 'Platinum' | string;
  name: string;
  tagline: string;
  pricePerPax: number;
  minPax: number;
  image: string;
  featured?: boolean;
  highlights: string[];
  menu: BuffetMenuSections;
  ingredients: IngredientSpec[];
}

export type StallCategory =
  | 'Nusantara'
  | 'Internasional'
  | 'Dessert & Minuman';

export interface FoodStall {
  id: string;
  name: string;
  category: StallCategory;
  pricePerPortion: number;
  minPortion: number;
  unitLabel: string;
  description: string;
  image: string;
  isPopular?: boolean;
  ingredients: IngredientSpec[];
}

export interface DecorAddon {
  id: string;
  name: string;
  price: number;
  description: string;
  badge?: string;
}

export interface OrderStallItem {
  stallId: string;
  stallName: string;
  portions: number;
  pricePerPortion: number;
}

export interface OrderDecorItem {
  decorId: string;
  decorName: string;
  price: number;
}

export type BookingIntent = 'Food Tasting' | 'Kunci Tanggal (DP)';

export interface CateringOrder {
  id: string;
  bookingCode: string;
  clientName: string;
  phone: string;
  email: string;
  venue: string;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // e.g., "10:00 - 14:00 WIB"
  tastingDate?: string; // YYYY-MM-DD
  tastingSession?: string;
  pax: number;
  packageId: string;
  packageName: string;
  packagePricePerPax: number;
  stalls: OrderStallItem[];
  decorAddons: OrderDecorItem[];
  subtotalBuffet: number;
  subtotalStalls: number;
  subtotalDecor: number;
  totalAmount: number;
  dpAmount: number;
  bookingIntent: BookingIntent;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}
