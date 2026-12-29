export type GameId = 'blox-fruits';

export type ProductCategory = 'gamepass' | 'physical-fruit' | 'boosting';

export type ProductRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'legendary'
  | 'mythical'
  | 'service';

export type BoostingSubCategory =
  | 'beli-fag'
  | 'sword'
  | 'bounty'
  | 'draco'
  | 'melee'
  | 'fruit-v2'
  | 'rip'
  | 'other'
  | 'race-mas';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export type PaymentMethod = 'bank_qr' | 'momo' | 'card';

export interface Product {
  id: string;
  game: GameId;
  name: string;
  shortDesc: string;
  description: string;
  category: ProductCategory;
  subCategory?: BoostingSubCategory;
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

export interface CartItem {
  product: Product;
  quantity: number;
  note?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  game?: GameId;
  price: number;
  quantity: number;
  category: ProductCategory;
  emoji: string;
  note?: string;
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  contact?: string | null;
  balance: number;
  role: string;
  createdAt: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  contact: string;
  robloxUsername: string;
  note?: string;
  paymentMethod: PaymentMethod;
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
}

export interface CategoryMeta {
  id: ProductCategory | 'all';
  label: string;
  description: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  label: string;
}
