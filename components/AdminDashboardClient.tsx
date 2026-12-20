'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Database,
  Plus,
  ReceiptText,
  Webhook,
} from 'lucide-react';
import type { Order, Product, StoreMeta } from '@/lib/types';
import {
  formatDateTimeWIB,
  formatIDR,
  getOrderStatusTextClass,
  getPaymentBadgeClasses,
} from '@/lib/format';
import {
  fetchAllOrdersAdmin,
  fetchAllProductsAdmin,
  fetchStoreMetaAdmin,
  seedInitialDataOnce,
} from '@/lib/store';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminHeader } from './AdminHeader';
import { AdminFooter } from './AdminFooter';
import { ProductImage } from './ProductImage';

function DashboardInner() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<StoreMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedFeedback, setSeedFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ords, prods, storeMeta] = await Promise.all([
        fetchAllOrdersAdmin(),
        fetchAllProductsAdmin(),
        fetchStoreMetaAdmin(),
      ]);
      setOrders(ords);
      setProducts(prods);
      setMeta(storeMeta);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllOrdersAdmin(),
      fetchAllProductsAdmin(),
      fetchStoreMetaAdmin(),
    ])
      .then(([ords, prods, storeMeta]) => {
        if (!active) return;
        setOrders(ords);
        setProducts(prods);
        setMeta(storeMeta);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSeedInitialData = async () => {
    setSeeding(true);
    setSeedFeedback(null);
    try {
      const res = await seedInitialDataOnce();
      if (res.alreadySeeded) {
        setSeedFeedback('Data awal Firestore sudah pernah diinisialisasi.');
      } else {
        setSeedFeedback(
          'Berhasil mengisi 6 produk, 6 pesanan, dan metrik dasar ke Firebase Firestore.'
        );
      }
      await loadData();
    } catch {
      setSeedFeedback('Gagal mengisi data awal ke Firestore. Periksa izin akun admin.');
    } finally {
      setSeeding(false);
    }
  };

  const paidOrdersList = orders.filter((o) => o.payment_status === 'Paid');
  const pendingOrdersList = orders.filter((o) => o.payment_status === 'Pending');
  const paidRevenue = paidOrdersList.reduce((acc, o) => acc + o.total_amount, 0);

  const metrics = {
    totalOrders: (meta?.baseOrderCount || 0) + orders.length,
    paidOrders: (meta?.basePaidCount || 0) + paidOrdersList.length,
    pendingOrders: (meta?.basePendingCount || 0) + pendingOrdersList.length,
    totalRevenue: (meta?.baseRevenue || 0) + paidRevenue,
  };

  const recentOrders = orders.slice(0, 5);
  const lowStockProducts = [...products]
    .filter((p) => p.stock <= 3)
    .sort((a, b) => a.stock - b.stock);

  const needsSeed = !loading && !meta?.seeded && products.length === 0;

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader activeNav="dashboard" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Ringkasan Transaksi &amp; Toko
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Seluruh katalog, pesanan, dan log transaksi disimpan dan dimuat langsung dari Firebase Firestore.
            </p>
          </div>

          <Link
            href="/admin/products/create"
            className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-4 py-2 rounded-DEFAULT text-label-lg transition-colors duration-150 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Tambah Produk</span>
          </Link>
        </div>

        {needsSeed && (
          <section className="bg-light-surface-container-low border border-light-primary rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <h2 className="text-title-md text-light-on-surface">
                  Database Firestore Belum Diisi Data Awal
                </h2>
                <p className="text-body-md text-light-on-surface-variant">
                  Muat satu kali 6 produk katalog, 6 contoh pesanan, dan metrik historis LunaAudio ke Firebase Firestore.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedInitialData}
              className="inline-flex items-center gap-2 bg-light-primary text-light-on-primary hover:opacity-90 px-5 py-2.5 rounded-DEFAULT text-label-lg cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{seeding ? 'Menginisialisasi...' : 'Muat Data Awal ke Firestore'}</span>
            </button>
          </section>
        )}

        {seedFeedback && (
          <p
            role="status"
            className="bg-success-container text-on-success-container rounded-DEFAULT px-4 py-2.5 text-body-md"
          >
            {seedFeedback}
          </p>
        )}

        <section
          aria-label="Ringkasan metrik transaksi"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-md text-light-on-surface-variant">Total Pesanan</span>
              <ReceiptText className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '...' : metrics.totalOrders}
            </span>
            <span className="text-label-md text-light-on-surface-variant">
              Bulan Desember 2026
            </span>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-md text-light-on-surface-variant">
                Transaksi Berhasil
              </span>
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '...' : metrics.paidOrders}
            </span>
            <span className="text-label-md text-success">Status Paid terverifikasi</span>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-md text-light-on-surface-variant">
                Pembayaran Tertunda
              </span>
              <Clock className="w-5 h-5 text-on-warning-container shrink-0" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {loading ? '...' : metrics.pendingOrders}
            </span>
            <span className="text-label-md text-on-warning-container">
              Menunggu transfer VA / QRIS
            </span>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-md text-light-on-surface-variant">
                Total Pendapatan
              </span>
              <Banknote className="w-5 h-5 text-light-tertiary shrink-0" aria-hidden="true" />
            </div>
            <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
              {loading ? '...' : formatIDR(metrics.totalRevenue)}
            </span>
            <span className="text-label-md text-light-on-surface-variant">
              Hanya transaksi berstatus Paid
            </span>
          </article>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section
            aria-labelledby="recent-orders-heading"
            className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <h2 id="recent-orders-heading" className="text-title-lg text-light-on-surface">
                Pesanan Masuk Terbaru
              </h2>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-light-primary hover:underline text-label-md whitespace-nowrap"
              >
                <span>Lihat Semua Pesanan</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                    <th className="px-6 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                      ID Pesanan
                    </th>
                    <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                      Pembeli
                    </th>
                    <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                      Total
                    </th>
                    <th className="px-4 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                      Pembayaran
                    </th>
                    <th className="px-6 py-2.5 text-label-md text-light-on-surface-variant font-medium">
                      Status Pesanan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-8 text-center text-body-md text-light-on-surface-variant"
                      >
                        {loading ? 'Memuat pesanan...' : 'Belum ada pesanan di Firestore.'}
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-light-surface-container-low transition-colors duration-150"
                      >
                        <td className="px-6 py-4">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="font-mono text-mono-sm text-light-primary hover:underline tabular-nums whitespace-nowrap"
                          >
                            {order.order_number}
                          </Link>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-body-md text-light-on-surface whitespace-nowrap">
                            {order.customer_name}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                            {formatIDR(order.total_amount)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md whitespace-nowrap ${getPaymentBadgeClasses(
                              order.payment_status
                            )}`}
                          >
                            {order.payment_status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-label-md whitespace-nowrap ${getOrderStatusTextClass(
                              order.order_status
                            )}`}
                          >
                            {order.order_status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <section
              aria-labelledby="stock-alert-heading"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
                <h2 id="stock-alert-heading" className="text-title-lg text-light-on-surface">
                  Stok Perlu Perhatian
                </h2>
                <Link
                  href="/admin/products"
                  className="text-label-md text-light-primary hover:underline"
                >
                  Kelola
                </Link>
              </div>
              {lowStockProducts.length === 0 ? (
                <p className="text-body-md text-light-on-surface-variant">
                  {loading ? 'Memeriksa stok...' : 'Seluruh produk memiliki stok aman.'}
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {lowStockProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={`/admin/products/${product.id}/edit`}
                      className="flex items-center justify-between gap-2 py-1 hover:opacity-90 transition-opacity"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-DEFAULT overflow-hidden shrink-0 bg-light-surface-container-low">
                          <ProductImage src={product.image_url} alt={product.name} />
                        </div>
                        <span className="text-body-md text-light-on-surface truncate">
                          {product.name}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-mono-sm tabular-nums shrink-0 ${
                          product.stock <= 0
                            ? 'bg-light-error-container text-light-on-error-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {product.stock <= 0 ? 'Habis' : `Sisa ${product.stock}`}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section
              aria-labelledby="webhook-status-heading"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2 text-light-primary">
                <Webhook className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 id="webhook-status-heading" className="text-label-lg">
                  Backend Next.js Aktif
                </h2>
              </div>
              <p className="text-body-md text-light-on-surface-variant">
                Database server lokal Next.js API &amp; sesi cookie HttpOnly aktif dengan kontrol akses berbasis peran serta isolasi PII kontak pembeli.
              </p>
              {meta?.lastWebhookAt && (
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Notifikasi terakhir: {formatDateTimeWIB(meta.lastWebhookAt)}
                </span>
              )}
            </section>
          </aside>
        </div>
      </main>

      <AdminFooter current="dashboard" />
    </div>
  );
}

export function AdminDashboardClient() {
  return (
    <AdminAuthGuard>
      <DashboardInner />
    </AdminAuthGuard>
  );
}
