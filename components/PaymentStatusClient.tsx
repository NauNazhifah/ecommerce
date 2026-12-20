'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AudioLines,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Store,
  TimerOff,
  XCircle,
} from 'lucide-react';
import type { Order, OrderStatus, PaymentStatus } from '@/lib/types';
import { formatIDR } from '@/lib/format';
import {
  applyPaymentStatusSimulation,
  fetchPublicOrderById,
  type SimulatedPaymentState,
} from '@/lib/store';
import { useAccounts } from './AccountProvider';
import { StoreFooter } from './StoreFooter';
import { ProductImage } from './ProductImage';

interface PaymentStatusClientProps {
  orderId: string;
}

const STATE_CONFIG: Record<
  SimulatedPaymentState,
  {
    heading: string;
    badge: string;
    desc: string;
    orderStatusText: (os: OrderStatus) => string;
    ctaLabel: string;
    ctaHref: string;
    boxClass: string;
    badgeClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  paid: {
    heading: 'Pembayaran Berhasil',
    badge: 'Paid',
    desc: 'Status pembayaran berhasil tercatat di Firebase Firestore. Pesanan Anda sedang disiapkan oleh tim LunaAudio.',
    orderStatusText: (os) => `${os} — Siap Diproses`,
    ctaLabel: 'Kembali Belanja di Katalog',
    ctaHref: '/',
    boxClass: 'bg-success-container text-on-success-container',
    badgeClass: 'bg-success-container text-on-success-container',
    Icon: CheckCircle2,
  },
  pending: {
    heading: 'Menunggu Pembayaran',
    badge: 'Pending',
    desc: 'Transaksi Anda telah dibuat di Midtrans. Segera selesaikan pembayaran sebelum batas waktu berakhir.',
    orderStatusText: () => 'New — Menunggu Pembayaran',
    ctaLabel: 'Buka Kembali Checkout',
    ctaHref: '/checkout',
    boxClass: 'bg-warning-container text-on-warning-container',
    badgeClass: 'bg-warning-container text-on-warning-container',
    Icon: Clock,
  },
  failed: {
    heading: 'Pembayaran Gagal',
    badge: 'Failed',
    desc: 'Transaksi ditolak oleh penyedia pembayaran. Silakan ulangi proses checkout dengan metode pembayaran lain.',
    orderStatusText: () => 'Cancelled — Pembayaran Gagal',
    ctaLabel: 'Ulangi Checkout',
    ctaHref: '/checkout',
    boxClass: 'bg-light-error-container text-light-on-error-container',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    Icon: AlertCircle,
  },
  expired: {
    heading: 'Batas Waktu Berakhir',
    badge: 'Expired',
    desc: 'Waktu penyelesaian pembayaran di Midtrans telah habis. Anda dapat membuat pesanan baru dari katalog.',
    orderStatusText: () => 'Cancelled — Kedaluwarsa',
    ctaLabel: 'Pesan Ulang di Katalog',
    ctaHref: '/',
    boxClass: 'bg-warning-container text-on-warning-container',
    badgeClass: 'bg-warning-container text-on-warning-container',
    Icon: TimerOff,
  },
  cancelled: {
    heading: 'Pembayaran Dibatalkan',
    badge: 'Cancelled',
    desc: 'Transaksi pembayaran dibatalkan sebelum diselesaikan. Anda dapat membuat pesanan baru kapan saja.',
    orderStatusText: () => 'Cancelled',
    ctaLabel: 'Kembali ke Katalog',
    ctaHref: '/',
    boxClass: 'bg-light-error-container text-light-on-error-container',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    Icon: XCircle,
  },
};

const STATE_TABS: { key: SimulatedPaymentState; label: string }[] = [
  { key: 'paid', label: 'Paid' },
  { key: 'pending', label: 'Pending' },
  { key: 'failed', label: 'Failed' },
  { key: 'expired', label: 'Expired' },
  { key: 'cancelled', label: 'Cancelled' },
];

function paymentStatusToKey(status: PaymentStatus): SimulatedPaymentState {
  switch (status) {
    case 'Paid':
      return 'paid';
    case 'Pending':
      return 'pending';
    case 'Failed':
      return 'failed';
    case 'Expired':
      return 'expired';
    case 'Cancelled':
    case 'Refunded':
    default:
      return 'cancelled';
  }
}

export function PaymentStatusClient({ orderId }: PaymentStatusClientProps) {
  const { isAdmin } = useAccounts();
  const [order, setOrder] = useState<Order | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);
  const [activeState, setActiveState] = useState<SimulatedPaymentState>('pending');
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicOrderById(orderId)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setNotFoundState(true);
          return;
        }
        setOrder(found);
        setActiveState(paymentStatusToKey(found.payment_status));
      })
      .catch(() => {
        if (active) setNotFoundState(true);
      })
      .finally(() => {
        if (active) setPageLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (pageLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
          <div className="h-96 rounded-lg bg-light-surface-container-low animate-pulse" />
        </main>
        <StoreFooter compact />
      </div>
    );
  }

  if (notFoundState || !order) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Pesanan tidak ditemukan
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Pastikan nomor pesanan <span className="font-mono">{orderId}</span> sudah benar.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-6 py-2.5 rounded-DEFAULT text-label-lg"
          >
            <Store className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Katalog</span>
          </Link>
        </main>
        <StoreFooter compact />
      </div>
    );
  }

  const cfg = STATE_CONFIG[activeState];
  const StatusIcon = cfg.Icon;

  const refreshFromFirestore = async () => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const latest = await fetchPublicOrderById(order.order_number);
      if (!latest) {
        setFeedback('Pesanan tidak ditemukan di Firestore.');
        return;
      }
      setOrder(latest);
      setActiveState(paymentStatusToKey(latest.payment_status));
      setFeedback('Status transaksi berhasil diperbarui dari Firebase Firestore.');
    } catch {
      setFeedback('Gagal memeriksa status terbaru dari Firestore.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStateSwitch = async (key: SimulatedPaymentState) => {
    setActionLoading(true);
    setFeedback(null);
    try {
      const updated = await applyPaymentStatusSimulation(
        order.order_number,
        key,
        order.payment.payment_type || 'QRIS (GoPay)',
        isAdmin
      );
      setOrder(updated);
      setActiveState(key);
      setFeedback(`Status pembayaran di Firestore diperbarui ke ${STATE_CONFIG[key].badge}.`);
    } catch {
      setFeedback(
        'Perubahan status dibatasi oleh aturan keamanan Firestore (pesanan sudah diproses atau dikirim).'
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary rounded-sm whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-DEFAULT bg-light-tertiary text-light-on-tertiary inline-flex items-center justify-center shrink-0">
              <AudioLines className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-headline-md text-light-on-surface tracking-tight">
              LunaAudio
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center text-label-lg text-light-on-surface-variant hover:text-light-on-surface pb-1 whitespace-nowrap"
            >
              Katalog
            </Link>
            <Link
              href={`/payment/${order.order_number}`}
              className="inline-flex items-center text-label-lg text-light-tertiary border-b-2 border-light-tertiary pb-1 whitespace-nowrap"
            >
              Cek Pesanan
            </Link>
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center text-label-md text-light-on-surface-variant hover:text-light-on-surface px-3 py-1.5 rounded-DEFAULT border border-light-outline-variant whitespace-nowrap"
            >
              Portal Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <section
          aria-label="Simulasi status transaksi Midtrans"
          className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <span className="text-label-md text-light-on-surface-variant">
            Simulasi Status Midtrans (FR-036):
          </span>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih status pembayaran">
            {STATE_TABS.map((tab) => {
              const selected = activeState === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  disabled={actionLoading}
                  onClick={() => handleStateSwitch(tab.key)}
                  className={`px-4 py-1 rounded-full text-label-md transition-colors duration-150 cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                    selected
                      ? 'bg-light-tertiary text-light-on-tertiary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-live="polite"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-light-outline-variant">
            <div className="flex items-start gap-4">
              <span
                className={`w-12 h-12 rounded-full inline-flex items-center justify-center shrink-0 ${cfg.boxClass}`}
              >
                <StatusIcon className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                    {cfg.heading}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md whitespace-nowrap ${cfg.badgeClass}`}
                  >
                    {cfg.badge}
                  </span>
                </div>
                <p className="text-body-md text-light-on-surface-variant max-w-prose">
                  {cfg.desc}
                </p>
              </div>
            </div>
          </div>

          {feedback && (
            <p
              role="status"
              className="text-label-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface px-4 py-2.5 rounded-DEFAULT"
            >
              {feedback}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface-variant">Nomor Pesanan</span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums break-all">
                {order.order_number}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface-variant">
                ID Transaksi Midtrans
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums break-all">
                {order.payment.transaction_id}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface-variant">
                Metode Pembayaran
              </span>
              <span className="text-label-lg text-light-on-surface">
                {order.payment.payment_type}
              </span>
            </div>
            <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface-variant">Status Pesanan</span>
              <span className="text-label-lg text-light-on-surface">
                {cfg.orderStatusText(order.order_status)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-4 border-t border-light-outline-variant">
            <h2 className="text-title-md text-light-on-surface">Rincian Item Pesanan</h2>
            <ul className="flex flex-col gap-2">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-1">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-md overflow-hidden bg-light-surface-container-low shrink-0">
                      <ProductImage src={item.image_url} alt={item.product_name} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-label-lg text-light-on-surface truncate">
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
                </li>
              ))}
            </ul>

            <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-light-outline-variant">
              <span className="text-title-md text-light-on-surface">Total Pembayaran</span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {formatIDR(order.total_amount)}
              </span>
            </div>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-body-md text-light-on-surface-variant">
              Data transaksi ini dibaca langsung dari dokumen non-PII Firebase Firestore. Kontak dan alamat pengiriman pembeli tersimpan aman di subkoleksi privat admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              href={cfg.ctaHref}
              className="inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150"
            >
              <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{cfg.ctaLabel}</span>
            </Link>

            <button
              type="button"
              disabled={actionLoading}
              onClick={refreshFromFirestore}
              className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${actionLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Periksa Status Terbaru</span>
            </button>
          </div>
        </section>
      </main>

      <StoreFooter compact />
    </div>
  );
}
