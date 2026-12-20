import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, getSessionAccount } from '@/lib/server/auth';
import { readDb, sanitizeAccount, writeDb } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import type { AccountRole } from '@/lib/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const found = db.accounts.find((a) => a.id === id);
  if (!found) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }
  return NextResponse.json({ account: sanitizeAccount(found) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: AccountRole;
    };

    const db = readDb();
    const index = db.accounts.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Akun yang akan diubah tidak ditemukan.' },
        { status: 404 }
      );
    }

    const current = db.accounts[index];
    const name = (body.name ?? current.name).trim();
    const email = (body.email ?? current.email).trim().toLowerCase();
    const phone = (body.phone ?? current.phone).trim();
    const role: AccountRole =
      body.role === 'admin' || body.role === 'customer' ? body.role : current.role;
    const nextPassword = body.password ?? '';

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Nama lengkap minimal 2 karakter.' },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 400 });
    }
    if (nextPassword && nextPassword.length < 6) {
      return NextResponse.json(
        { error: 'Kata sandi baru minimal 6 karakter.' },
        { status: 400 }
      );
    }
    if (
      db.accounts.some(
        (a) => a.id !== id && a.email.trim().toLowerCase() === email
      )
    ) {
      return NextResponse.json(
        { error: 'Email tersebut sudah digunakan akun lain.' },
        { status: 409 }
      );
    }

    const updated = {
      ...current,
      name,
      email,
      phone,
      role,
      password_hash: nextPassword
        ? hashPassword(nextPassword)
        : current.password_hash,
      updated_at: new Date().toISOString(),
    };

    db.accounts[index] = updated;
    writeDb(db);

    return NextResponse.json({ account: sanitizeAccount(updated) });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui akun.' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const index = db.accounts.findIndex((a) => a.id === id);
  if (index === -1) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }

  const session = await getSessionAccount();
  db.accounts.splice(index, 1);
  writeDb(db);

  const res = NextResponse.json({ ok: true });
  if (session?.id === id) {
    clearSessionCookie(res);
  }
  return res;
}
