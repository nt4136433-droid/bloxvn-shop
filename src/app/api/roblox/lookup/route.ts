import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get('username')?.trim();

  if (!username || username.length < 3) {
    return NextResponse.json(
      { error: 'Tên tài khoản Roblox phải có ít nhất 3 ký tự.' },
      { status: 400 }
    );
  }

  try {
    const userRes = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usernames: [username],
        excludeBannedUsers: false,
      }),
      cache: 'no-store',
    });

    if (!userRes.ok) {
      return NextResponse.json(
        { error: 'Không thể kết nối tới máy chủ Roblox.' },
        { status: 502 }
      );
    }

    const userJson = (await userRes.json()) as {
      data?: { id: number; name: string; displayName: string }[];
    };
    const found = userJson.data?.[0];

    if (!found) {
      return NextResponse.json(
        { error: `Không tìm thấy tài khoản Roblox "${username}".` },
        { status: 404 }
      );
    }

    let avatarUrl: string | null = null;
    try {
      const thumbRes = await fetch(
        `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${found.id}&size=150x150&format=Png&isCircular=false`,
        { cache: 'no-store' }
      );
      if (thumbRes.ok) {
        const thumbJson = (await thumbRes.json()) as {
          data?: { imageUrl?: string }[];
        };
        avatarUrl = thumbJson.data?.[0]?.imageUrl || null;
      }
    } catch {
      avatarUrl = null;
    }

    return NextResponse.json({
      id: found.id,
      name: found.name,
      displayName: found.displayName,
      avatarUrl,
    });
  } catch (error) {
    console.error('Roblox lookup error:', error);
    return NextResponse.json(
      { error: 'Lỗi khi kiểm tra tài khoản Roblox.' },
      { status: 500 }
    );
  }
}
