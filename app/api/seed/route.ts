import { NextResponse } from 'next/server';
import { readDb } from '@/lib/server/db';

export async function POST() {
  const db = readDb();
  return NextResponse.json({ alreadySeeded: true, seeded: db.meta.seeded });
}
