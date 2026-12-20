import { NextRequest, NextResponse } from 'next/server';
import { readDb, sanitizeAccount, writeDb } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import type { AccountRole } from '@/lib/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    accounts: db.accounts.map(sanitizeAccount),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: AccountRole;
    };

    const name = (body.name ?? '').trim();
    const email = (body.email ?? '').trim().toLowerCase();
    const phone = (body.phone ?? '').trim();
    const password = body.password ?? '';
    const role: AccountRole = body.role === 'admin' ? 'admin' : 'customer';

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Nama lengkap minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 6 karakter.' },
        { status: 400 }
      );
    }

    const db = readDb();
    if (db.accounts.some((a) => a.email.trim().toLowerCase() === email)) {
      return NextResponse.json(
        { error: 'Email tersebut sudah terdaftar.' },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const created = {
      id: `acc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      email,
      password_hash: hashPassword(password),
      phone,
      role,
      created_at: now,
      updated_at: now,
    };

    db.accounts.unshift(created);
    writeDb(db);

    return NextResponse.json(
      { account: sanitizeAccount(created) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Gagal menambahkan akun.' },
      { status: 400 }
    );
  }
}
