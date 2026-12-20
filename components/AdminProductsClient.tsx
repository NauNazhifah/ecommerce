'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Database, Pencil, Plus, Search } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatIDR } from '@/lib/format';
import {
  fetchAllProductsAdmin,
  seedInitialDataOnce,
  updateProductAdmin,
} from '@/lib/store';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminHeader } from './AdminHeader';
import { AdminFooter } from './AdminFooter';
import { ProductImage } from './ProductImage';

function AdminProductsInner() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllProductsAdmin();
      setProducts(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchAllProductsAdmin()
      .then((list) => {
        if (!active) return;
        setProducts(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      all: products.length,
      active: products.filter((p) => p.is_active).length,
      inactive: products.filter((p) => !p.is_active).length,
    }),
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchS =
        statusFilter === 'all' ||
        (statusFilter === 'active' && p.is_active) ||
        (statusFilter === 'inactive' && !p.is_active);
      return matchQ && matchS;
    });
  }, [products, query, statusFilter]);

  const handleToggleActive = async (product: Product) => {
    setTogglingId(product.id);
    setFeedback(null);
    const nextActive = !product.is_active;
    try {
      const updated = await updateProductAdmin(product.id, { is_active: nextActive });
      setProducts((prev) =>
        prev.map((item) => (item.id === product.id ? updated : item))
      );
      setFeedback(
        `${product.name} berhasil diubah menjadi ${nextActive ? 'Aktif' : 'Nonaktif'}.`
      );
    } catch {
      setFeedback('Gagal mengubah status aktif produk di Firestore.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const res = await seedInitialDataOnce();
      setFeedback(
        res.alreadySeeded
          ? 'Data awal Firestore sudah tersedia.'
          : 'Data awal produk dan pesanan berhasil dimuat ke Firestore.'
      );
      await loadProducts();
    } catch {
      setFeedback('Gagal menginisialisasi data awal Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader activeNav="products" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Daftar Produk
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Kelola informasi produk, harga, stok, dan status aktif katalog langsung di Firebase Firestore.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!loading && products.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 border border-light-primary text-light-primary hover:bg-light-surface-container-low px-4 py-2 rounded-DEFAULT text-label-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{seeding ? 'Memuat...' : 'Muat Data Awal'}</span>
              </button>
            )}
            <Link
              href="/admin/products/create"
              className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-4 py-2 rounded-DEFAULT text-label-lg transition-colors duration-150 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah Produk Baru</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <div className="flex items-center w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3 py-1 focus-within:border-light-tertiary focus-within:ring-2 focus-within:ring-light-tertiary">
              <Search className="w-4 h-4 text-light-on-surface-variant mr-2 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cari nama atau SKU produk"
                placeholder="Cari produk atau SKU..."
                className="w-full border-0 bg-transparent text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0 py-1.5"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="text-label-md text-light-on-surface-variant">
              Status:
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
              }
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3 py-2 text-body-md text-light-on-surface focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
            >
              <option value="all">Semua ({counts.all})</option>
              <option value="active">Aktif ({counts.active})</option>
              <option value="inactive">Nonaktif ({counts.inactive})</option>
            </select>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            className="text-body-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface px-4 py-2.5 rounded-DEFAULT"
          >
            {feedback}
          </p>
        )}

        <section
          aria-label="Tabel daftar produk"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-6 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                    Produk
                  </th>
                  <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                    Harga
                  </th>
                  <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                    Stok
                  </th>
                  <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                    Status
                  </th>
                  <th className="px-6 py-2.5 text-label-md text-light-on-surface-variant font-medium text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-body-md text-light-on-surface-variant"
                    >
                      Memuat daftar produk dari Firebase Firestore...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-body-md text-light-on-surface-variant"
                    >
                      Tidak ada produk yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-150"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-DEFAULT overflow-hidden shrink-0 bg-light-surface-container-low">
                            <ProductImage src={product.image_url} alt={product.name} />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-title-md text-light-on-surface truncate">
                              {product.name}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant">
                              SKU: {product.sku}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatIDR(product.price)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {product.stock <= 0 ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-mono text-mono-sm tabular-nums whitespace-nowrap">
                            0 unit
                          </span>
                        ) : product.stock <= 3 ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm tabular-nums whitespace-nowrap">
                            {product.stock} unit
                          </span>
                        ) : (
                          <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                            {product.stock} unit
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          disabled={togglingId === product.id}
                          onClick={() => handleToggleActive(product)}
                          title="Klik untuk mengubah status aktif di katalog pembeli"
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap ${
                            product.is_active
                              ? 'bg-success-container text-on-success-container hover:opacity-90'
                              : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                          }`}
                        >
                          {product.is_active ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-md whitespace-nowrap"
                        >
                          <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <AdminFooter current="products" />
    </div>
  );
}

export function AdminProductsClient() {
  return (
    <AdminAuthGuard>
      <AdminProductsInner />
    </AdminAuthGuard>
  );
}
