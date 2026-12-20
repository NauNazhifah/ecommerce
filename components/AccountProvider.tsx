'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AccountRole, DummyAccount } from '@/lib/types';

export interface AccountActionResult {
  ok: boolean;
  error?: string;
  account?: DummyAccount;
}

export interface AccountCreatePayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: AccountRole;
}

export interface AccountUpdatePayload {
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: AccountRole;
}

interface AccountContextValue {
  accounts: DummyAccount[];
  currentAccount: DummyAccount | null;
  isAdmin: boolean;
  authReady: boolean;
  refreshAccounts: () => Promise<void>;
  login: (email: string, password: string) => Promise<AccountActionResult>;
  loginAs: (accountId: string) => Promise<AccountActionResult>;
  register: (input: AccountCreatePayload) => Promise<AccountActionResult>;
  logout: () => Promise<void>;
  createAccount: (input: AccountCreatePayload) => Promise<AccountActionResult>;
  updateAccount: (
    id: string,
    input: AccountUpdatePayload
  ) => Promise<AccountActionResult>;
  deleteAccount: (id: string) => Promise<AccountActionResult>;
  resetAccounts: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<DummyAccount[]>([]);
  const [currentAccount, setCurrentAccount] = useState<DummyAccount | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const refreshAccounts = useCallback(async () => {
    try {
      const [meRes, listRes] = await Promise.all([
        fetch('/api/auth/me', { cache: 'no-store' }),
        fetch('/api/accounts', { cache: 'no-store' }),
      ]);
      if (meRes.ok) {
        const meData = (await meRes.json()) as { account: DummyAccount | null };
        setCurrentAccount(meData.account ?? null);
      }
      if (listRes.ok) {
        const listData = (await listRes.json()) as { accounts: DummyAccount[] };
        setAccounts(Array.isArray(listData.accounts) ? listData.accounts : []);
      }
    } catch {
      // Keep current state if network fails transiently
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshAccounts();
      if (active) setAuthReady(true);
    })();
    return () => {
      active = false;
    };
  }, [refreshAccounts]);

  const login = useCallback(
    async (email: string, password: string): Promise<AccountActionResult> => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = (await res.json()) as {
          account?: DummyAccount;
          error?: string;
        };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || 'Gagal masuk.' };
        }
        setCurrentAccount(data.account);
        return { ok: true, account: data.account };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const loginAs = useCallback(
    async (accountId: string): Promise<AccountActionResult> => {
      try {
        const res = await fetch(
          `/api/accounts/${encodeURIComponent(accountId)}/switch`,
          { method: 'POST' }
        );
        const data = (await res.json()) as {
          account?: DummyAccount;
          error?: string;
        };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || 'Gagal berpindah akun.' };
        }
        setCurrentAccount(data.account);
        return { ok: true, account: data.account };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const register = useCallback(
    async (input: AccountCreatePayload): Promise<AccountActionResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          account?: DummyAccount;
          error?: string;
        };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || 'Gagal mendaftar.' };
        }
        setCurrentAccount(data.account);
        setAccounts((prev) => [data.account!, ...prev]);
        return { ok: true, account: data.account };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setCurrentAccount(null);
    }
  }, []);

  const createAccount = useCallback(
    async (input: AccountCreatePayload): Promise<AccountActionResult> => {
      try {
        const res = await fetch('/api/accounts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          account?: DummyAccount;
          error?: string;
        };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || 'Gagal menambahkan akun.' };
        }
        setAccounts((prev) => [data.account!, ...prev]);
        return { ok: true, account: data.account };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const updateAccount = useCallback(
    async (
      id: string,
      input: AccountUpdatePayload
    ): Promise<AccountActionResult> => {
      try {
        const res = await fetch(`/api/accounts/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = (await res.json()) as {
          account?: DummyAccount;
          error?: string;
        };
        if (!res.ok || !data.account) {
          return { ok: false, error: data.error || 'Gagal memperbarui akun.' };
        }
        setAccounts((prev) =>
          prev.map((acc) => (acc.id === id ? data.account! : acc))
        );
        setCurrentAccount((prev) => (prev?.id === id ? data.account! : prev));
        return { ok: true, account: data.account };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const deleteAccount = useCallback(
    async (id: string): Promise<AccountActionResult> => {
      try {
        const res = await fetch(`/api/accounts/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok) {
          return { ok: false, error: data.error || 'Gagal menghapus akun.' };
        }
        setAccounts((prev) => prev.filter((acc) => acc.id !== id));
        setCurrentAccount((prev) => (prev?.id === id ? null : prev));
        return { ok: true };
      } catch {
        return { ok: false, error: 'Gagal menghubungi server Next.js.' };
      }
    },
    []
  );

  const resetAccounts = useCallback(async () => {
    try {
      const res = await fetch('/api/accounts/reset', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { accounts: DummyAccount[] };
        setAccounts(data.accounts);
        setCurrentAccount(null);
      }
    } catch {
      // Ignore transient failure
    }
  }, []);

  const isAdmin = currentAccount?.role === 'admin';

  const value = useMemo(
    () => ({
      accounts,
      currentAccount,
      isAdmin,
      authReady,
      refreshAccounts,
      login,
      loginAs,
      register,
      logout,
      createAccount,
      updateAccount,
      deleteAccount,
      resetAccounts,
    }),
    [
      accounts,
      currentAccount,
      isAdmin,
      authReady,
      refreshAccounts,
      login,
      loginAs,
      register,
      logout,
      createAccount,
      updateAccount,
      deleteAccount,
      resetAccounts,
    ]
  );

  return (
    <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
  );
}

export function useAccounts(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error('useAccounts must be used within AccountProvider');
  }
  return ctx;
}
