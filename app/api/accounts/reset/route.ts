import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/server/auth';
import { readDb, sanitizeAccount, writeDb } from '@/lib/server/db';
import { buildSeedAccounts } from '@/lib/server/seedData';

export async function POST() {
  const db = readDb();
  db.accounts = buildSeedAccounts();
  writeDb(db);

  const res = NextResponse.json({
    accounts: db.accounts.map(sanitizeAccount),
  });
  clearSessionCookie(res);
  return res;
}
