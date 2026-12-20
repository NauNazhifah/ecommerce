'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { PackageOpen, SearchX, ShieldCheck, ShoppingCart } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatIDR, getStockBadge } from '@/lib/format';
import { fetchActiveProducts } from '@/lib/store';
import { useCart } from './CartProvider';
import { StoreHeader } from './StoreHeader';
import { StoreFooter } from './StoreFooter';
import { ProductImage } from './ProductImage';

interface CatalogClientProps {
  initialQuery?: string;
  initialCategory?: string;
}

const CATEGORIES = [
  { key: 'all', label: 'Semua Produk' },
  { key: 'Headphone', label: 'Headphone & IEM' },
  { key: 'DAC', label: 'DAC & Amplifier' },
  { key: 'Speaker', label: 'Speaker & Kabel' },
] as const;

export function CatalogClient({
  initialQuery = '',
  initialCategory = 'all',
}: CatalogClientProps) {
  const { addItem } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortMode, setSortMode] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let active = true;
    fetchActiveProducts()
      .then((list) => {
        if (!active) return;
        setErrorMsg(null);
        setProducts(list);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Gagal memuat katalog produk dari Firebase Firestore. Periksa koneksi lalu coba lagi.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: products.length,
      Headphone: 0,
      DAC: 0,
      Speaker: 0,
    };
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchCat = activeCategory === 'all' || product.category === activeCategory;
      const matchStock = !inStockOnly || product.stock > 0;
      const matchQ =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      return matchCat && matchStock && matchQ;
    });

    if (sortMode === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [products, searchQuery, activeCategory, inStockOnly, sortMode]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setInStockOnly(false);
    setSortMode('featured');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StoreHeader
        activeNav="catalog"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          {/* Left Sticky Filter Rail */}
          <aside
            aria-label="Filter katalog produk"
            className="lg:sticky lg:top-24 flex flex-col gap-6"
          >
            <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                Katalog Audio
              </h1>
              <p className="text-body-md text-light-on-surface-variant">
                Perangkat dengar presisi untuk studio dan meja kerja. Seluruh item berstatus aktif siap kirim.
              </p>
            </div>

            {/* Category Filter */}
            <section aria-labelledby="filter-kategori-heading" className="flex flex-col gap-2">
              <h2 id="filter-kategori-heading" className="text-label-lg text-light-on-surface">
                Kategori Produk
              </h2>
              <div
                className="flex flex-wrap lg:flex-col gap-1.5"
                role="radiogroup"
                aria-label="Pilih kategori"
              >
                {CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setActiveCategory(cat.key)}
                      className={`w-auto lg:w-full text-left flex items-center justify-between gap-3 px-4 py-2 rounded-DEFAULT transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-light-tertiary text-light-on-tertiary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span className="text-label-lg">{cat.label}</span>
                      <span className="font-mono text-mono-sm tabular-nums">
                        {categoryCounts[cat.key] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Stock Availability Filter */}
            <section
              aria-labelledby="filter-stok-heading"
              className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant"
            >
              <h2 id="filter-stok-heading" className="text-label-lg text-light-on-surface">
                Ketersediaan
              </h2>
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary accent-light-primary focus:ring-light-primary"
                />
                <span className="text-body-md text-light-on-surface">
                  Hanya tampilkan stok tersedia
                </span>
              </label>
            </section>

            {/* Midtrans Payment Verification Note */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-light-primary">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-label-lg">Pembayaran Midtrans</span>
              </div>
              <p className="text-body-md text-light-on-surface-variant">
                Mendukung QRIS, Virtual Account BCA/Mandiri/BNI, GoPay, dan Kartu Kredit dengan penyimpanan transaksi di Firebase Firestore.
              </p>
            </div>
          </aside>

          {/* Right Catalog Grid Area */}
          <section aria-label="Daftar produk aktif" className="flex flex-col gap-6">
            {/* Catalog Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <p className="text-body-md text-light-on-surface-variant">
                Menampilkan{' '}
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {filteredProducts.length}
                </span>{' '}
                produk aktif
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-label-md text-light-on-surface-variant">
                  Urutkan:
                </label>
                <select
                  id="sort-select"
                  value={sortMode}
                  onChange={(e) =>
                    setSortMode(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3 py-1.5 text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                >
                  <option value="featured">Pilihan Utama</option>
                  <option value="price-asc">Harga Terendah</option>
                  <option value="price-desc">Harga Tertinggi</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-4 animate-pulse"
                  >
                    <div className="w-full aspect-square rounded-md bg-light-surface-container-low" />
                    <div className="h-4 w-24 rounded bg-light-surface-container-low" />
                    <div className="h-6 w-3/4 rounded bg-light-surface-container-low" />
                    <div className="h-10 w-full rounded-DEFAULT bg-light-surface-container-low" />
                  </div>
                ))}
              </div>
            ) : errorMsg ? (
              <div className="bg-light-error-container text-light-on-error-container rounded-lg p-6 text-body-md flex flex-wrap items-center justify-between gap-4">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setErrorMsg(null);
                    setReloadNonce((n) => n + 1);
                  }}
                  className="inline-flex items-center justify-center bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low px-4 py-2 rounded-DEFAULT text-label-md cursor-pointer whitespace-nowrap"
                >
                  Coba Lagi
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-4">
                <PackageOpen className="w-12 h-12 text-light-on-surface-variant" aria-hidden="true" />
                <div className="flex flex-col gap-1 max-w-md">
                  <h3 className="text-title-lg text-light-on-surface">
                    Katalog Firestore masih kosong
                  </h3>
                  <p className="text-body-md text-light-on-surface-variant">
                    Masuk ke Portal Admin menggunakan akun Google untuk mengisi data awal katalog produk LunaAudio ke Firebase Firestore.
                  </p>
                </div>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center justify-center bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150"
                >
                  Masuk Portal Admin
                </Link>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-4">
                <SearchX className="w-12 h-12 text-light-on-surface-variant" aria-hidden="true" />
                <div className="flex flex-col gap-1 max-w-md">
                  <h3 className="text-title-lg text-light-on-surface">Produk tidak ditemukan</h3>
                  <p className="text-body-md text-light-on-surface-variant">
                    Tidak ada produk aktif yang cocok dengan kata kunci atau filter Anda. Coba reset pencarian.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
                >
                  Tampilkan Semua Produk
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                {filteredProducts.map((product, index) => {
                  const stockBadge = getStockBadge(product.stock);
                  const outOfStock = product.stock <= 0;
                  return (
                    <motion.article
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.2) }}
                      className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col justify-between gap-4 hover:border-light-primary transition-colors duration-150"
                    >
                      <div className="flex flex-col gap-4">
                        <Link
                          href={`/products/${product.id}`}
                          className="block w-full aspect-square rounded-md bg-light-surface-container-low overflow-hidden"
                        >
                          <ProductImage
                            src={product.image_url}
                            alt={product.name}
                            className={`w-full h-full object-cover transition-transform duration-200 hover:scale-[1.02] ${
                              outOfStock ? 'opacity-80' : ''
                            }`}
                          />
                        </Link>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-label-md text-light-on-surface-variant">
                            {product.categoryLabel}
                          </span>
                          <span
                            role="status"
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-label-md whitespace-nowrap ${stockBadge.className}`}
                          >
                            {stockBadge.label}
                          </span>
                        </div>

                        <header className="flex flex-col gap-1">
                          <h3 className="text-title-lg text-light-on-surface">
                            <Link
                              href={`/products/${product.id}`}
                              className="hover:text-light-primary transition-colors duration-150"
                            >
                              {product.name}
                            </Link>
                          </h3>
                          <p className="text-body-md text-light-on-surface-variant line-clamp-3">
                            {product.shortDescription}
                          </p>
                        </header>
                      </div>

                      <footer className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-title-md text-light-on-surface tabular-nums font-medium">
                            {formatIDR(product.price)}
                          </span>
                          <Link
                            href={`/products/${product.id}`}
                            className="text-label-md text-light-primary hover:underline whitespace-nowrap"
                          >
                            Lihat Detail
                          </Link>
                        </div>

                        {outOfStock ? (
                          <button
                            type="button"
                            disabled
                            className="w-full inline-flex items-center justify-center gap-2 bg-light-surface-container-high text-light-on-surface-variant cursor-not-allowed px-4 py-2 rounded-DEFAULT opacity-75 text-label-lg"
                          >
                            Stok Habis
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addItem(product.id, 1, product.stock, product.name)}
                            className="w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary px-4 py-2 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
                          >
                            <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Tambah ke Keranjang</span>
                          </button>
                        )}
                      </footer>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
