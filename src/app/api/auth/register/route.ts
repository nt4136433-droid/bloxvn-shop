import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawUsername = String(body?.username || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const displayName = String(body?.displayName || rawUsername).trim();
    const contact = body?.contact ? String(body.contact).trim() : null;

    if (!/^[a-z0-9_]{3,24}$/.test(rawUsername)) {
      return NextResponse.json(
        {
          error:
            'Tên đăng nhập từ 3-24 ký tự, chỉ gồm chữ thường, số và dấu gạch dưới (_).',
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Mật khẩu phải có ít nhất 6 ký tự.' },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({
      where: { username: rawUsername },
    });
    if (exists) {
      return NextResponse.json(
        { error: 'Tên đăng nhập này đã được sử dụng.' },
        { status: 409 }
      );
    }

    const created = await prisma.user.create({
      data: {
        username: rawUsername,
        displayName: displayName || rawUsername,
        contact,
        passwordHash: hashPassword(password),
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        contact: true,
        balance: true,
        role: true,
        createdAt: true,
      },
    });

    const token = signSessionToken(created.id);
    const res = NextResponse.json({ user: created }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    console.error('POST /api/auth/register error:', error);
    return NextResponse.json(
      { error: 'Không thể đăng ký tài khoản lúc này.' },
      { status: 500 }
    );
  }
}
