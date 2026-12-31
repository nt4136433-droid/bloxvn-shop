import {
  OrderStatus,
  PaymentMethod,
  ProductCategory,
  ProductRarity,
} from '@/types/shop';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function generateOrderId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `BX-${num}`;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  gamepass: 'Gamepass & Trái VV',
  'physical-fruit': 'Trái Vật Lý',
  boosting: 'Cày Thuê',
};

export const RARITY_CONFIG: Record<
  ProductRarity,
  { label: string; className: string; dotClass: string }
> = {
  common: {
    label: 'Common',
    className: 'border-slate-300 bg-slate-100 text-slate-700',
    dotClass: 'bg-slate-400',
  },
  uncommon: {
    label: 'Uncommon',
    className: 'border-sky-300 bg-sky-50 text-sky-700',
    dotClass: 'bg-sky-500',
  },
  rare: {
    label: 'Rare',
    className: 'border-indigo-300 bg-indigo-50 text-indigo-700',
    dotClass: 'bg-indigo-500',
  },
  legendary: {
    label: 'Legendary',
    className: 'border-amber-300 bg-amber-50 text-amber-700',
    dotClass: 'bg-amber-500',
  },
  mythical: {
    label: 'Mythical',
    className: 'border-rose-300 bg-rose-50 text-rose-700',
    dotClass: 'bg-rose-500',
  },
  service: {
    label: 'Dịch vụ',
    className: 'border-blue-300 bg-blue-50 text-blue-700',
    dotClass: 'bg-blue-500',
  },
};

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'Chờ xác nhận',
    className: 'border-amber-300 bg-amber-50 text-amber-700',
  },
  processing: {
    label: 'Đang xử lý',
    className: 'border-blue-300 bg-blue-50 text-blue-700',
  },
  completed: {
    label: 'Hoàn thành',
    className: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  },
  cancelled: {
    label: 'Đã hủy',
    className: 'border-rose-300 bg-rose-50 text-rose-700',
  },
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bank_qr: 'Chuyển khoản VietQR tự động',
  momo: 'Ví MoMo',
  card: 'Thẻ cào điện thoại / Game',
};

const FRUIT_SLUG_ALIASES: Record<string, string> = {
  leopard: 'tiger',
  falcon: 'eagle',
  rumble: 'lightning',
};

const AVAILABLE_FRUIT_IMAGES = new Set([
  'rocket', 'spin', 'blade', 'spring', 'bomb', 'smoke',
  'spike', 'flame', 'ice', 'sand', 'dark', 'eagle',
  'diamond', 'light', 'rubber', 'ghost', 'magma', 'quake',
  'buddha', 'love', 'creation', 'spider', 'sound', 'phoenix',
  'portal', 'lightning', 'pain', 'blizzard', 'gravity', 'mammoth',
  't-rex', 'dough', 'shadow', 'gas', 'spirit', 'tiger',
  'yeti', 'magnet', 'venom', 'kitsune', 'control', 'dragon',
]);

const AVAILABLE_GAMEPASS_IMAGES = new Set([
  'gp-x2-boss-drops',
  'gp-fast-boats',
  'gp-fruit-storage',
  'gp-x2-money',
  'gp-x2-mastery',
  'gp-dark-blade',
  'gp-fruit-notifier',
]);

export function getFruitImageUrl(productId: string): string | null {
  if (AVAILABLE_GAMEPASS_IMAGES.has(productId)) {
    return `/gamepasses/${productId}.png`;
  }
  if (!productId.startsWith('fruit-') && !productId.startsWith('perm-')) {
    return null;
  }
  const rawSlug = productId.replace(/^(fruit-|perm-)/, '');
  const slug = FRUIT_SLUG_ALIASES[rawSlug] || rawSlug;
  if (!AVAILABLE_FRUIT_IMAGES.has(slug)) return null;
  return `/fruits/${slug}.png`;
}
