import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/server/auth';
import { readDb, sanitizeAccount } from '@/lib/server/db';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const found = db.accounts.find((a) => a.id === id);
  if (!found) {
    return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  }
  const res = NextResponse.json({ account: sanitizeAccount(found) });
  attachSessionCookie(res, found.id);
  return res;
}
