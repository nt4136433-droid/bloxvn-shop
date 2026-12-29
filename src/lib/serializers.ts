import type {
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
  Product as PrismaProduct,
} from '@prisma/client';
import {
  BoostingSubCategory,
  GameId,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductRarity,
} from '@/types/shop';

export function serializeProduct(p: PrismaProduct): Product {
  let features: string[] = [];
  try {
    const parsed = JSON.parse(p.features);
    if (Array.isArray(parsed)) features = parsed.map(String);
  } catch {
    features = [];
  }

  return {
    id: p.id,
    game: (p.game as GameId) || 'blox-fruits',
    name: p.name,
    shortDesc: p.shortDesc,
    description: p.description,
    category: (p.category as ProductCategory) || 'fruit',
    subCategory: (p.subCategory as BoostingSubCategory) || undefined,
    rarity: (p.rarity as ProductRarity) || 'rare',
    price: p.price,
    originalPrice: p.originalPrice ?? undefined,
    stock: p.stock,
    soldCount: p.soldCount,
    deliveryTime: p.deliveryTime,
    emoji: p.emoji,
    accentGradient: p.accentGradient,
    badge: p.badge ?? undefined,
    featured: p.featured,
    requiresAccount: p.requiresAccount,
    features,
    createdAt: p.createdAt.toISOString(),
  };
}

export function serializeOrder(
  o: PrismaOrder & { items: PrismaOrderItem[] }
): Order {
  return {
    id: o.id,
    customerName: o.customerName,
    contact: o.contact,
    robloxUsername: o.robloxUsername,
    note: o.note ?? undefined,
    paymentMethod: (o.paymentMethod as PaymentMethod) || 'bank_qr',
    couponCode: o.couponCode ?? undefined,
    discountAmount: o.discountAmount,
    subtotal: o.subtotal,
    total: o.total,
    status: (o.status as OrderStatus) || 'pending',
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((item) => ({
      productId: item.productId || '',
      productName: item.productName,
      game: (item.game as GameId) || 'blox-fruits',
      price: item.price,
      quantity: item.quantity,
      category: (item.category as ProductCategory) || 'fruit',
      emoji: item.emoji,
      note: item.note ?? undefined,
    })),
  };
}
