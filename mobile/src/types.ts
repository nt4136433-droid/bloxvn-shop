export type ProductCategory = 'gamepass' | 'physical-fruit' | 'boosting';

export type ProductRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'legendary'
  | 'mythical'
  | 'service';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export interface Product {
  id: string;
  game: string;
  name: string;
  shortDesc: string;
  description: string;
  category: ProductCategory;
  subCategory?: string;
  rarity: ProductRarity;
  price: number;
  originalPrice?: number;
  stock: number;
  soldCount: number;
  deliveryTime: string;
  emoji: string;
  accentGradient: string;
  badge?: string;
  featured?: boolean;
  requiresAccount?: boolean;
  features: string[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  category: ProductCategory;
  emoji: string;
  note?: string;
}

export interface Order {
  id: string;
  customerName: string;
  contact: string;
  robloxUsername: string;
  note?: string;
  paymentMethod: string;
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  boosting: 'Cày Thuê',
  'physical-fruit': 'Trái Vật Lý',
  gamepass: 'Gamepass & Trái VV',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  processing: 'Đang cày',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã hủy',
};

export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month} ${hour}:${min}`;
}
