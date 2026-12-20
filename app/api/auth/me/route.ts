import { NextResponse } from 'next/server';
import { getSessionAccount } from '@/lib/server/auth';

export async function GET() {
  const account = await getSessionAccount();
  return NextResponse.json({ account });
}
