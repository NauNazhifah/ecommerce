'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { Order, OrderStatus, PaymentNotificationLog } from '@/lib/types';
import {
  formatDateTimeWIB,
  formatIDR,
  getPaymentBadgeClasses,
} from '@/lib/format';
import {
  fetchOrderDetailAdmin,
  updateOrderStatusAdmin,
} from '@/lib/store';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminHeader } from './AdminHeader';
import { AdminFooter } from './AdminFooter';
import { ProductImage } from './ProductImage';

interface AdminOrderDetailClientProps {
  orderId: string;
}

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'New', label: 'New — Pesanan baru dibuat' },
  { value: 'Processing', label: 'Processing — Sedang diproses' },
  { value: 'Shipped', label: 'Shipped — Telah dikirim' },
  { value: 'Completed', label: 'Completed — Pesanan selesai' },
  { value: 'Cancelled', label: 'Cancelled — Dibatalkan' },
];

function AdminOrderDetailInner({ orderId }: AdminOrderDetailClientProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [notifications, setNotifications] = useState<PaymentNotificationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>('New');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetchOrderDetailAdmin(orderId)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setNotFoundState(true);
          return;
        }
        setOrder(res.order);
        setSelectedStatus(res.order.order_status);
        setNotifications(res.notifications);
      })
      .catch(() => {
        if (active) setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <AdminHeader activeNav="orders" />
        <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12">
          <div className="h-96 rounded-lg bg-light-surface-container-low animate-pulse" />
        </main>
        <AdminFooter current="orders" />
      </div>
    );
  }

  if (notFoundState || !order) {
    return (
      <div className="min-h-screen flex flex-col">
        <AdminHeader activeNav="orders" />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Pesanan tidak ditemukan
          </h1>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary px-6 py-2.5 rounded-DEFAULT text-label-lg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Daftar Pesanan</span>
          </Link>
        </main>
        <AdminFooter current="orders" />
      </div>
    );
  }

  const latestWebhook = notifications[0];
  const webhookTimestamp =
    latestWebhook?.received_at || order.payment.paid_at || order.payment.updated_at;

  const handleStatusSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const updated = await updateOrderStatusAdmin(order.order_number, selectedStatus);
      setOrder(updated);
      setSelectedStatus(updated.order_status);
      setFeedback({
        type: 'success',
        message: `Status pesanan berhasil diubah menjadi ${updated.order_status}.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Gagal memperbarui status pesanan di Firestore.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader activeNav="orders" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-2">
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-light-primary hover:underline w-fit text-label-md"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Daftar Pesanan</span>
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface tabular-nums">
                Pesanan {order.order_number}
              </h1>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-label-md whitespace-nowrap ${getPaymentBadgeClasses(
                  order.payment_status
                )}`}
              >
                {order.payment_status}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              Dibuat: {formatDateTimeWIB(order.created_at)} · ID Transaksi Midtrans:{' '}
              {order.payment.transaction_id}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <section
              aria-labelledby="buyer-info-heading"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <h2
                id="buyer-info-heading"
                className="text-title-lg text-light-on-surface pb-3 border-b border-light-outline-variant"
              >
                Informasi Pembeli &amp; Pengiriman (Subkoleksi Privat)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface-variant">Nama Pembeli</span>
                  <span className="text-title-md text-light-on-surface">{order.customer_name}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface-variant">
                    Email &amp; Telepon
                  </span>
                  <span className="text-body-md text-light-on-surface break-words">
                    {order.customer_email || '-'} · {order.customer_phone || '-'}
                  </span>
                </div>
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface-variant">
                    Alamat Pengiriman
                  </span>
                  <span className="text-body-md text-light-on-surface leading-relaxed">
                    {order.shipping_address || '-'}
                  </span>
                </div>
              </div>
            </section>

            <section
              aria-labelledby="order-items-heading"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <h2
                id="order-items-heading"
                className="text-title-lg text-light-on-surface pb-3 border-b border-light-outline-variant"
              >
                Produk yang Dibeli (Snapshot Harga)
              </h2>
              <div className="flex flex-col divide-y divide-light-outline-variant">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-DEFAULT overflow-hidden shrink-0 bg-light-surface-container-low">
                        <ProductImage src={item.image_url} alt={item.product_name} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-title-md text-light-on-surface truncate">
                          {item.product_name}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {item.quantity} unit x {formatIDR(item.price)}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {formatIDR(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-4">
                <span className="text-title-lg text-light-on-surface">Total Pembayaran</span>
                <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                  {formatIDR(order.total_amount)}
                </span>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <section
              aria-labelledby="update-status-heading"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
            >
              <h2
                id="update-status-heading"
                className="text-title-lg text-light-on-surface pb-3 border-b border-light-outline-variant"
              >
                Status Pemrosesan Pesanan
              </h2>
              <p className="text-body-md text-light-on-surface-variant">
                Status pesanan terpisah dari status pembayaran Midtrans. Perbarui tahap pemenuhan pesanan di sini.
              </p>

              <form onSubmit={handleStatusSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="order-status-select"
                    className="text-label-md text-light-on-surface"
                  >
                    Status Saat Ini
                  </label>
                  <select
                    id="order-status-select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-3.5 py-2.5 text-body-md text-light-on-surface focus:outline-none focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
                  >
                    {ORDER_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-4 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw
                    className={`w-4 h-4 shrink-0 ${submitting ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{submitting ? 'Menyimpan...' : 'Perbarui Status Pesanan'}</span>
                </button>

                {feedback && (
                  <div
                    role="status"
                    className={`rounded-DEFAULT px-3.5 py-2.5 flex items-center gap-2 ${
                      feedback.type === 'success'
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-body-md">{feedback.message}</span>
                  </div>
                )}
              </form>
            </section>

            <section
              aria-labelledby="midtrans-log-heading"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2 text-light-primary">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 id="midtrans-log-heading" className="text-label-lg">
                  Log Pembayaran Midtrans
                </h2>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-mono-sm text-light-on-surface">
                  Metode: {order.payment.payment_type || 'Menunggu pemilihan'}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Status: {order.payment.transaction_status} ({order.payment_status})
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Notifikasi: {formatDateTimeWIB(webhookTimestamp)}
                </span>
              </div>

              {notifications.length > 0 && (
                <div className="pt-3 mt-1 border-t border-light-outline-variant flex flex-col gap-2">
                  <span className="text-label-md text-light-on-surface-variant">
                    Riwayat Notifikasi ({notifications.length})
                  </span>
                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                    {notifications.map((entry) => (
                      <div
                        key={entry.id}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3 py-2 flex flex-col gap-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm text-light-on-surface">
                            {entry.transaction_status}
                          </span>
                          <span className="text-label-md text-light-on-surface-variant">
                            {entry.verification_status}
                          </span>
                        </div>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {formatDateTimeWIB(entry.received_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>

      <AdminFooter current="orders" />
    </div>
  );
}

export function AdminOrderDetailClient({ orderId }: AdminOrderDetailClientProps) {
  return (
    <AdminAuthGuard>
      <AdminOrderDetailInner orderId={orderId} />
    </AdminAuthGuard>
  );
}
