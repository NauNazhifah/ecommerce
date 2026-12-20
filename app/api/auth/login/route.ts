import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/server/auth';
import { readDb, sanitizeAccount } from '@/lib/server/db';
import { verifyPassword } from '@/lib/server/password';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email ?? '').trim().toLowerCase();
    const password = body.password ?? '';

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const found = db.accounts.find((a) => a.email.trim().toLowerCase() === email);
    if (!found || !verifyPassword(password, found.password_hash)) {
      return NextResponse.json(
        { error: 'Email atau kata sandi tidak cocok dengan data akun.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ account: sanitizeAccount(found) });
    attachSessionCookie(res, found.id);
    return res;
  } catch {
    return NextResponse.json({ error: 'Permintaan login tidak valid.' }, { status: 400 });
  }
}
