import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeProduct } from '@/lib/serializers';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const game = searchParams.get('game');
    const category = searchParams.get('category');

    const where: Record<string, string> = {};
    if (game && game !== 'all') where.game = game;
    if (category && category !== 'all') where.category = category;

    const rows = await prisma.product.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(rows.map(serializeProduct));
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { error: 'Không thể tải danh sách sản phẩm' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    if (!body?.name || typeof body.price !== 'number') {
      return NextResponse.json(
        { error: 'Thiếu tên sản phẩm hoặc giá bán hợp lệ' },
        { status: 400 }
      );
    }

    const id =
      body.id && typeof body.id === 'string'
        ? body.id
        : `${body.category || 'item'}-${Date.now().toString(36)}`;

    const created = await prisma.product.create({
      data: {
        id,
        game: body.game || 'blox-fruits',
        name: String(body.name).trim(),
        shortDesc: String(body.shortDesc || 'Sản phẩm chất lượng, giao nhanh.'),
        description: String(
          body.description || body.shortDesc || 'Giao dịch nhanh chóng, bảo hành 100%.'
        ),
        category: body.category || 'fruit',
        subCategory: body.subCategory || null,
        rarity: body.rarity || 'rare',
        price: Math.max(0, Math.round(Number(body.price))),
        originalPrice: body.originalPrice
          ? Math.max(0, Math.round(Number(body.originalPrice)))
          : null,
        stock: Math.max(0, Math.round(Number(body.stock ?? 10))),
        soldCount: Math.max(0, Math.round(Number(body.soldCount ?? 0))),
        deliveryTime: String(body.deliveryTime || '5 - 15 phút'),
        emoji: String(body.emoji || '🎁'),
        accentGradient: String(
          body.accentGradient || 'from-cyan-500/30 via-blue-600/20 to-indigo-900/40'
        ),
        badge: body.badge ? String(body.badge) : null,
        featured: Boolean(body.featured),
        requiresAccount: Boolean(body.requiresAccount),
        features: JSON.stringify(
          Array.isArray(body.features) && body.features.length > 0
            ? body.features
            : ['Giao nhanh trong game', 'Bảo hành uy tín 100%', 'Hỗ trợ 24/7']
        ),
      },
    });

    return NextResponse.json(serializeProduct(created), { status: 201 });
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json(
      { error: 'Không thể tạo sản phẩm mới' },
      { status: 500 }
    );
  }
}
