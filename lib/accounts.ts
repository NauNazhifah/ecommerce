import type { AccountRole, DummyAccount } from './types';

export const DUMMY_ACCOUNTS_STORAGE_KEY = 'lunaaudio_dummy_accounts_v1';
export const DUMMY_SESSION_STORAGE_KEY = 'lunaaudio_dummy_session_v1';

export const SEED_DUMMY_ACCOUNTS: DummyAccount[] = [
  {
    id: 'acc-admin-01',
    name: 'Admin LunaAudio',
    email: 'admin@lunaaudio.id',
    password: 'password123',
    phone: '0812-1000-0001',
    role: 'admin',
    created_at: '2026-01-10T08:00:00.000Z',
    updated_at: '2026-01-10T08:00:00.000Z',
  },
  {
    id: 'acc-user-01',
    name: 'Budi Santoso',
    email: 'budi@lunaaudio.id',
    password: 'password123',
    phone: '0813-2244-5566',
    role: 'customer',
    created_at: '2026-03-14T10:30:00.000Z',
    updated_at: '2026-03-14T10:30:00.000Z',
  },
  {
    id: 'acc-user-02',
    name: 'Sari Wulandari',
    email: 'sari@lunaaudio.id',
    password: 'password123',
    phone: '0857-8899-1122',
    role: 'customer',
    created_at: '2026-06-21T14:15:00.000Z',
    updated_at: '2026-06-21T14:15:00.000Z',
  },
  {
    id: 'acc-user-03',
    name: 'Dimas Pratama',
    email: 'dimas@lunaaudio.id',
    password: 'password123',
    phone: '0821-7766-3344',
    role: 'customer',
    created_at: '2026-09-02T09:45:00.000Z',
    updated_at: '2026-09-02T09:45:00.000Z',
  },
];

export interface AccountCreateInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: AccountRole;
}

export interface AccountUpdateInput {
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: AccountRole;
}

export function loadStoredAccounts(): DummyAccount[] {
  if (typeof window === 'undefined') {
    return SEED_DUMMY_ACCOUNTS;
  }
  try {
    const raw = window.localStorage.getItem(DUMMY_ACCOUNTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        DUMMY_ACCOUNTS_STORAGE_KEY,
        JSON.stringify(SEED_DUMMY_ACCOUNTS)
      );
      return SEED_DUMMY_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return SEED_DUMMY_ACCOUNTS;
    }
    return parsed as DummyAccount[];
  } catch {
    return SEED_DUMMY_ACCOUNTS;
  }
}

export function saveStoredAccounts(accounts: DummyAccount[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DUMMY_ACCOUNTS_STORAGE_KEY,
      JSON.stringify(accounts)
    );
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function loadStoredSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(DUMMY_SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveStoredSessionId(accountId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (accountId) {
      window.localStorage.setItem(DUMMY_SESSION_STORAGE_KEY, accountId);
    } else {
      window.localStorage.removeItem(DUMMY_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function generateAccountId(): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `acc-${Date.now().toString(36)}-${random}`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
