import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeProduct } from '@/lib/serializers';
import { getCurrentUser } from '@/lib/auth';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json(
        { error: 'Không tìm thấy sản phẩm' },
        { status: 404 }
      );
    }
    return NextResponse.json(serializeProduct(product));
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi tải sản phẩm' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const updated = await prisma.product.update({
      where: { id },
      data: {
        game: body.game,
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        shortDesc: body.shortDesc,
        description: body.description,
        category: body.category,
        subCategory: body.subCategory ?? null,
        rarity: body.rarity,
        price:
          body.price !== undefined
            ? Math.max(0, Math.round(Number(body.price)))
            : undefined,
        originalPrice:
          body.originalPrice !== undefined
            ? body.originalPrice
              ? Math.max(0, Math.round(Number(body.originalPrice)))
              : null
            : undefined,
        stock:
          body.stock !== undefined
            ? Math.max(0, Math.round(Number(body.stock)))
            : undefined,
        deliveryTime: body.deliveryTime,
        emoji: body.emoji,
        accentGradient: body.accentGradient,
        badge: body.badge ? String(body.badge) : null,
        featured: body.featured,
        requiresAccount: body.requiresAccount,
        features: Array.isArray(body.features)
          ? JSON.stringify(body.features)
          : undefined,
      },
    });

    return NextResponse.json(serializeProduct(updated));
  } catch (error) {
    console.error('PUT /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Không thể cập nhật sản phẩm' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Không thể xóa sản phẩm' },
      { status: 500 }
    );
  }
}
