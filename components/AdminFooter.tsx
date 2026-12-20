import React from 'react';
import Link from 'next/link';

interface AdminFooterProps {
  current: 'dashboard' | 'products' | 'orders';
}

export function AdminFooter({ current }: AdminFooterProps) {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest">
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-label-md text-light-on-surface-variant">
          © 2026 LunaAudio Indonesia — Portal Administrator &amp; Monitoring Midtrans.
        </p>
        <div className="flex items-center gap-4">
          {current !== 'dashboard' && (
            <Link
              href="/admin/dashboard"
              className="text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              Dashboard
            </Link>
          )}
          {current !== 'products' && (
            <Link
              href="/admin/products"
              className="text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              Produk
            </Link>
          )}
          {current !== 'orders' && (
            <Link
              href="/admin/orders"
              className="text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              Pesanan
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
