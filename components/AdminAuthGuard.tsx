'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { useAccounts } from './AccountProvider';

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { authReady, currentAccount, isAdmin, logout } = useAccounts();

  useEffect(() => {
    if (authReady && !currentAccount) {
      router.replace('/admin/login');
    }
  }, [authReady, currentAccount, router]);

  if (!authReady || !currentAccount) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center p-6">
        <div className="text-body-md text-light-on-surface-variant">
          Memverifikasi sesi Administrator...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Akses Administrator Ditolak
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Akun <span className="font-mono text-mono-sm">{currentAccount.email}</span> memiliki peran <span className="font-mono text-mono-sm">{currentAccount.role}</span> dan tidak memiliki izin administrator.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace('/admin/login');
              }}
              className="inline-flex items-center justify-center bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-5 py-2.5 rounded-DEFAULT text-label-lg cursor-pointer"
            >
              Ganti Akun
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-5 py-2.5 rounded-DEFAULT text-label-lg"
            >
              Kembali ke Toko
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
