import React from 'react';
import Link from 'next/link';

interface StoreFooterProps {
  compact?: boolean;
  maxWidthClass?: string;
}

export function StoreFooter({
  compact = false,
  maxWidthClass = 'max-w-7xl',
}: StoreFooterProps) {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest mt-12">
      <div
        className={`${maxWidthClass} mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4`}
      >
        <p className="text-body-md text-light-on-surface-variant">
          © 2026 LunaAudio Indonesia. Pembayaran diproses aman melalui Midtrans Snap.
        </p>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-label-md text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
          >
            Garansi &amp; Pengiriman
          </Link>
          {!compact && (
            <Link
              href="/payment/ORD-20261220-0482"
              className="text-label-md text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
            >
              Cek Status Pembayaran
            </Link>
          )}
          <Link
            href="/admin/login"
            className="text-label-md text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
