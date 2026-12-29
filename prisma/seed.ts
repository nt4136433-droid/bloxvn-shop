import { PrismaClient } from '@prisma/client';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../src/data/products';

const prisma = new PrismaClient();

async function main() {
  console.log('Đang làm mới danh sách sản phẩm Blox Fruits...');
  const validIds = INITIAL_PRODUCTS.map((p) => p.id);

  await prisma.product.deleteMany({
    where: { NOT: { id: { in: validIds } } },
  });

  console.log('Đang seed dữ liệu sản phẩm...');
  for (const p of INITIAL_PRODUCTS) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        game: p.game,
        name: p.name,
        shortDesc: p.shortDesc,
        description: p.description,
        category: p.category,
        subCategory: p.subCategory ?? null,
        rarity: p.rarity,
        price: p.price,
        originalPrice: p.originalPrice ?? null,
        stock: p.stock,
        soldCount: p.soldCount,
        deliveryTime: p.deliveryTime,
        emoji: p.emoji,
        accentGradient: p.accentGradient,
        badge: p.badge ?? null,
        featured: Boolean(p.featured),
        requiresAccount: Boolean(p.requiresAccount),
        features: JSON.stringify(p.features),
      },
      create: {
        id: p.id,
        game: p.game,
        name: p.name,
        shortDesc: p.shortDesc,
        description: p.description,
        category: p.category,
        subCategory: p.subCategory ?? null,
        rarity: p.rarity,
        price: p.price,
        originalPrice: p.originalPrice ?? null,
        stock: p.stock,
        soldCount: p.soldCount,
        deliveryTime: p.deliveryTime,
        emoji: p.emoji,
        accentGradient: p.accentGradient,
        badge: p.badge ?? null,
        featured: Boolean(p.featured),
        requiresAccount: Boolean(p.requiresAccount),
        features: JSON.stringify(p.features),
        createdAt: new Date(p.createdAt),
      },
    });
  }

  console.log('Đang seed đơn hàng mẫu...');
  for (const o of INITIAL_ORDERS) {
    const exists = await prisma.order.findUnique({ where: { id: o.id } });
    if (exists) continue;
    await prisma.order.create({
      data: {
        id: o.id,
        customerName: o.customerName,
        contact: o.contact,
        robloxUsername: o.robloxUsername,
        note: o.note ?? null,
        paymentMethod: o.paymentMethod,
        couponCode: o.couponCode ?? null,
        discountAmount: o.discountAmount,
        subtotal: o.subtotal,
        total: o.total,
        status: o.status,
        createdAt: new Date(o.createdAt),
        items: {
          create: o.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            game: item.game ?? 'blox-fruits',
            price: item.price,
            quantity: item.quantity,
            category: item.category,
            emoji: item.emoji,
            note: item.note ?? null,
          })),
        },
      },
    });
  }

  console.log(
    `Hoàn tất seed! (${INITIAL_PRODUCTS.length} sản phẩm Blox Fruits, ${INITIAL_ORDERS.length} đơn mẫu)`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
