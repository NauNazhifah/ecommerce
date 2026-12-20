import { NextResponse } from 'next/server';
import { requireAdminAccount } from '@/lib/server/auth';
import { readDb } from '@/lib/server/db';

export async function GET() {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  const db = readDb();
  return NextResponse.json({ meta: db.meta });
}
