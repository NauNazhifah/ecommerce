'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AudioLines, Search, ShoppingBag, User } from 'lucide-react';
import { useAccounts } from './AccountProvider';
import { useCart } from './CartProvider';

interface StoreHeaderProps {
  activeNav?: 'catalog' | 'status' | 'cart';
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  showSearch?: boolean;
}

export function StoreHeader({
  activeNav = 'catalog',
  searchQuery,
  onSearchChange,
  showSearch = true,
}: StoreHeaderProps) {
  const router = useRouter();
  const { totalCount } = useCart();
  const { currentAccount, authReady } = useAccounts();
  const [localQuery, setLocalQuery] = useState('');

  const controlled = typeof onSearchChange === 'function';
  const value = controlled ? searchQuery ?? '' : localQuery;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (controlled) {
      onSearchChange(value);
      return;
    }
    const trimmed = value.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Brand Mark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary rounded-sm shrink-0 whitespace-nowrap"
        >
          <span className="w-8 h-8 rounded-DEFAULT bg-light-tertiary text-light-on-tertiary inline-flex items-center justify-center shrink-0">
            <AudioLines className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-headline-md text-light-on-surface tracking-tight">
            LunaAudio
          </span>
        </Link>

        {/* Searchbar (FR-004) */}
        {showSearch && (
          <div className="w-full md:w-96 order-3 md:order-2">
            <form
              onSubmit={handleSubmit}
              role="search"
              className="flex items-center w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-3 py-1 focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-150"
            >
              <input
                type="search"
                value={value}
                onChange={(e) => {
                  if (controlled) {
                    onSearchChange(e.target.value);
                  } else {
                    setLocalQuery(e.target.value);
                  }
                }}
                aria-label="Cari produk audio"
                placeholder="Cari headphone, DAC, atau speaker..."
                className="w-full border-0 bg-transparent text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0 py-1.5 px-1"
              />
              <button
                type="submit"
                aria-label="Cari produk"
                className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary p-1.5 rounded-sm transition-colors duration-150 cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        )}

        {/* Global Actions */}
        <nav aria-label="Navigasi utama" className="flex items-center gap-4 order-2 md:order-3 shrink-0">
          <Link
            href="/"
            className={`hidden sm:inline-flex items-center text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeNav === 'catalog'
                ? 'text-light-tertiary border-b-2 border-light-tertiary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Katalog
          </Link>
          <Link
            href="/payment/ORD-20261220-0482"
            className={`hidden sm:inline-flex items-center text-label-lg pb-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
              activeNav === 'status'
                ? 'text-light-tertiary border-b-2 border-light-tertiary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Cek Pesanan
          </Link>
          <Link
            href="/admin/login"
            className="hidden lg:inline-flex items-center text-label-md text-light-on-surface-variant hover:text-light-on-surface px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            Portal Admin
          </Link>

          {authReady && currentAccount ? (
            <Link
              href="/accounts"
              className="inline-flex items-center gap-1.5 text-label-md text-light-on-surface bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant px-3 py-1.5 rounded-DEFAULT whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <User className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span className="max-w-28 truncate">
                {currentAccount.name.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-label-md text-light-primary hover:underline px-2 py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Masuk</span>
            </Link>
          )}

          {showSearch && (
            <Link
              href="/cart"
              aria-label={`Buka keranjang belanja, ${totalCount} item`}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary ${
                activeNav === 'cart'
                  ? 'bg-light-surface-container-low border border-light-tertiary text-light-tertiary'
                  : 'bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant text-light-on-surface'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-label-lg hidden sm:inline">Keranjang</span>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-mono-sm tabular-nums"
              >
                {totalCount}
              </span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
