'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatIDR, getStockBadge } from '@/lib/format';
import { fetchActiveProducts } from '@/lib/store';
import { useCart } from './CartProvider';
import { StoreHeader } from './StoreHeader';
import { StoreFooter } from './StoreFooter';
import { ProductImage } from './ProductImage';

export function CartClient() {
  const router = useRouter();
  const { items, updateQuantity, removeItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchActiveProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.id, p);
    return map;
  }, [products]);

  const enrichedItems = useMemo(() => {
    return items
      .map((entry) => {
        const product = productMap.get(entry.productId);
        if (!product) return null;
        const stockIssue = !product.is_active || product.stock < entry.quantity || product.stock <= 0;
        return {
          product,
          quantity: entry.quantity,
          subtotal: product.price * entry.quantity,
          stockIssue,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items, productMap]);

  const totalQty = enrichedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = enrichedItems.reduce((sum, item) => sum + item.subtotal, 0);
  const hasStockIssue = enrichedItems.some((item) => item.stockIssue);

  return (
    <div className="min-h-screen flex flex-col">
      <StoreHeader activeNav="cart" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Keranjang Belanja
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Periksa kembali produk dan jumlah pembelian sebelum melanjutkan ke checkout.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-light-primary hover:underline text-label-md whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Lanjut Belanja</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 animate-pulse h-48" />
        ) : enrichedItems.length === 0 ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-4">
            <ShoppingBag className="w-12 h-12 text-light-on-surface-variant" aria-hidden="true" />
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="text-title-lg text-light-on-surface">Keranjang belanja Anda kosong</h2>
              <p className="text-body-md text-light-on-surface-variant">
                Jelajahi katalog LunaAudio untuk memilih headphone, DAC, atau speaker meja.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150"
            >
              Lihat Katalog Produk
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section aria-label="Daftar produk di keranjang" className="lg:col-span-8 flex flex-col gap-4">
              {enrichedItems.map(({ product, quantity, subtotal, stockIssue }) => {
                const badge = getStockBadge(product.stock);
                return (
                  <article
                    key={product.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <Link
                        href={`/products/${product.id}`}
                        className="w-24 h-24 rounded-md bg-light-surface-container-low overflow-hidden shrink-0"
                      >
                        <ProductImage src={product.image_url} alt={product.name} />
                      </Link>
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-title-md text-light-on-surface truncate">
                            <Link
                              href={`/products/${product.id}`}
                              className="hover:text-light-primary transition-colors"
                            >
                              {product.name}
                            </Link>
                          </h2>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-label-md whitespace-nowrap ${badge.className}`}
                          >
                            {product.stock > 3 ? `Stok: ${product.stock}` : badge.label}
                          </span>
                        </div>
                        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                          {formatIDR(product.price)} / unit
                        </span>
                        {stockIssue && (
                          <span className="text-label-md text-light-error">
                            {!product.is_active
                              ? 'Produk sedang nonaktif. Hapus item ini untuk melanjutkan.'
                              : `Stok tersisa ${product.stock} unit. Sesuaikan jumlah sebelum checkout.`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-light-outline-variant">
                      <div className="inline-flex items-center border border-light-outline-variant rounded-DEFAULT bg-light-surface-container-low">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1, product.stock)}
                          disabled={quantity <= 1}
                          aria-label={`Kurangi jumlah ${product.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container rounded-l-DEFAULT transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="w-10 text-center font-mono text-mono-md text-light-on-surface tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1, product.stock)}
                          disabled={quantity >= product.stock || product.stock <= 0}
                          aria-label={`Tambah jumlah ${product.name}`}
                          className="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container rounded-r-DEFAULT transition-colors disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-right min-w-28">
                        <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                          {formatIDR(subtotal)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Hapus ${product.name} dari keranjang`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-DEFAULT text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside
              aria-label="Ringkasan belanja"
              className="lg:col-span-4 lg:sticky lg:top-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <h2 className="text-title-lg text-light-on-surface pb-3 border-b border-light-outline-variant">
                Ringkasan Belanja
              </h2>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-md text-light-on-surface-variant">
                    Total Item ({totalQty})
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {formatIDR(totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-md text-light-on-surface-variant">Validasi Stok</span>
                  {hasStockIssue ? (
                    <span className="text-label-md text-light-error">Perlu Penyesuaian</span>
                  ) : (
                    <span className="text-label-md text-success inline-flex items-center gap-1">
                      <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Tersedia
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-light-outline-variant">
                <span className="text-title-md text-light-on-surface">Total Belanja</span>
                <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  {formatIDR(totalAmount)}
                </span>
              </div>

              <button
                type="button"
                disabled={hasStockIssue}
                onClick={() => router.push('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:bg-light-surface-container-high disabled:text-light-on-surface-variant disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary focus-visible:ring-offset-2 px-6 py-3.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <p className="text-label-md text-light-on-surface-variant text-center">
                Harga final &amp; ketersediaan stok diverifikasi langsung dari Firebase Firestore saat checkout.
              </p>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
