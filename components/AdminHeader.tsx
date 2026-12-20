'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AudioLines, LogOut, Store } from 'lucide-react';
import { useAccounts } from './AccountProvider';

interface AdminHeaderProps {
  activeNav: 'dashboard' | 'products' | 'orders';
}

export function AdminHeader({ activeNav }: AdminHeaderProps) {
  const router = useRouter();
  const { logout } = useAccounts();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.push('/admin/login');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 shrink-0">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary rounded-sm whitespace-nowrap"
          >
            <span className="w-8 h-8 rounded-DEFAULT bg-light-tertiary text-light-on-tertiary inline-flex items-center justify-center shrink-0">
              <AudioLines className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tracking-tight">
              LunaAudio
            </span>
          </Link>
          <span className="text-label-md text-light-on-surface-variant px-2.5 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant whitespace-nowrap">
            Admin
          </span>
        </div>

        <nav aria-label="Navigasi admin" className="flex items-center gap-6">
          <Link
            href="/admin/dashboard"
            className={`inline-flex items-center text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeNav === 'dashboard'
                ? 'text-light-tertiary border-b-2 border-light-tertiary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/admin/products"
            className={`inline-flex items-center text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeNav === 'products'
                ? 'text-light-tertiary border-b-2 border-light-tertiary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Produk
          </Link>
          <Link
            href="/admin/orders"
            className={`inline-flex items-center text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeNav === 'orders'
                ? 'text-light-tertiary border-b-2 border-light-tertiary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Pesanan
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-label-md text-light-on-surface-variant hover:text-light-on-surface px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant whitespace-nowrap transition-colors duration-150"
          >
            <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lihat Toko</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 text-label-md text-light-on-surface-variant hover:text-light-error px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:opacity-60"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
