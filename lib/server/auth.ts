import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { readDb, sanitizeAccount } from './db';
import type { DummyAccount } from '@/lib/types';

export const SESSION_COOKIE_NAME = 'lunaaudio_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    'lunaaudio-nextjs-local-session-secret-change-in-production'
  );
}

function signPayload(payload: string): string {
  return createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
}

export function createSessionToken(accountId: string): string {
  const exp = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = Buffer.from(JSON.stringify({ id: accountId, exp })).toString(
    'base64url'
  );
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expected = signPayload(payload);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return null;
    }
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    ) as { id?: string; exp?: number };
    if (!decoded.id || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.id;
  } catch {
    return null;
  }
}

export async function getSessionAccount(): Promise<DummyAccount | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const accountId = verifySessionToken(token);
  if (!accountId) return null;

  const db = readDb();
  const found = db.accounts.find((a) => a.id === accountId);
  return found ? sanitizeAccount(found) : null;
}

export function attachSessionCookie(
  response: NextResponse,
  accountId: string
): void {
  const token = createSessionToken(accountId);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function requireAdminAccount(): Promise<
  | { ok: true; account: DummyAccount }
  | { ok: false; response: NextResponse }
> {
  const account = await getSessionAccount();
  if (!account) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      ),
    };
  }
  if (account.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Akses ditolak. Memerlukan peran Administrator.' },
        { status: 403 }
      ),
    };
  }
  return { ok: true, account };
}
