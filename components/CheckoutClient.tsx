'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  ChevronRight,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatIDR } from '@/lib/format';
import {
  applyPaymentStatusSimulation,
  createOrderCheckout,
  fetchActiveProducts,
  type CreatedCheckoutOrder,
} from '@/lib/store';
import { useAccounts } from './AccountProvider';
import { useCart } from './CartProvider';
import { StoreFooter } from './StoreFooter';
import { ProductImage } from './ProductImage';

const SNAP_PAYMENT_METHODS = [
  { id: 'QRIS (GoPay)', title: 'QRIS (GoPay / OVO / DANA)', desc: 'Pindai kode QR instan dari e-wallet atau mobile banking.' },
  { id: 'BCA Virtual Account', title: 'BCA Virtual Account', desc: 'Verifikasi otomatis melalui transfer Virtual Account BCA.' },
  { id: 'Mandiri Bill Payment', title: 'Mandiri Bill Payment', desc: 'Pembayaran via Livin’ by Mandiri atau ATM Mandiri.' },
  { id: 'BNI Virtual Account', title: 'BNI Virtual Account', desc: 'Transfer cepat via BNI Mobile Banking.' },
  { id: 'Kartu Kredit (Visa)', title: 'Kartu Kredit / Debit Online', desc: 'Visa, Mastercard, dan JCB dengan perlindungan 3DS.' },
];

export function CheckoutClient() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const { isAdmin } = useAccounts();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [customerName, setCustomerName] = useState('Raka Pratama');
  const [customerEmail, setCustomerEmail] = useState('raka.pratama@email.id');
  const [customerPhone, setCustomerPhone] = useState('0812-3456-7890');
  const [shippingAddress, setShippingAddress] = useState(
    'Jl. Kemang Timur Raya No. 42, Bangka, Mampang Prapatan, Jakarta Selatan 12730'
  );
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<CreatedCheckoutOrder | null>(null);
  const [snapModalOpen, setSnapModalOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(SNAP_PAYMENT_METHODS[0].id);
  const [processingSnap, setProcessingSnap] = useState(false);

  useEffect(() => {
    let active = true;
    fetchActiveProducts()
      .then((list) => {
        if (active) setProducts(list);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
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
        return {
          product,
          quantity: entry.quantity,
          subtotal: product.price * entry.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items, productMap]);

  const totalQty = enrichedItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = enrichedItems.reduce((sum, i) => sum + i.subtotal, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      !customerPhone.trim() ||
      !shippingAddress.trim()
    ) {
      setErrorBanner('Mohon lengkapi seluruh data pembeli dan alamat pengiriman sebelum melanjutkan.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customerEmail.trim())) {
      setErrorBanner('Format alamat email tidak valid.');
      return;
    }
    if (enrichedItems.length === 0 && !createdOrder) {
      setErrorBanner('Keranjang belanja kosong. Tambahkan produk terlebih dahulu.');
      return;
    }

    setErrorBanner(null);
    setSubmitting(true);
    try {
      const info = await createOrderCheckout({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        shipping_address: shippingAddress.trim(),
        items: enrichedItems.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
      });

      setCreatedOrder(info);
      clearCart();
      setSnapModalOpen(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal membuat pesanan di Firebase Firestore. Silakan coba lagi.';
      setErrorBanner(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteSandboxPayment = async (state: 'paid' | 'pending') => {
    if (!createdOrder) return;
    setProcessingSnap(true);
    try {
      await applyPaymentStatusSimulation(
        createdOrder.orderNumber,
        state,
        selectedMethod,
        isAdmin
      );
    } catch (err) {
      console.error('Sandbox payment simulation error:', err);
    } finally {
      setProcessingSnap(false);
      setSnapModalOpen(false);
      router.push(`/payment/${createdOrder.orderNumber}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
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

          <nav aria-label="Tahapan checkout" className="hidden md:flex items-center gap-3">
            <span className="text-label-md text-light-on-surface-variant whitespace-nowrap">
              Keranjang
            </span>
            <ChevronRight className="w-4 h-4 text-light-outline shrink-0" aria-hidden="true" />
            <span className="text-label-lg text-light-tertiary whitespace-nowrap">
              Checkout &amp; Konfirmasi
            </span>
            <ChevronRight className="w-4 h-4 text-light-outline shrink-0" aria-hidden="true" />
            <span className="text-label-md text-light-on-surface-variant whitespace-nowrap">
              Pembayaran Midtrans
            </span>
          </nav>

          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-light-primary hover:underline text-label-md whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Keranjang</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            Checkout &amp; Konfirmasi Pesanan
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Data pesanan disimpan secara atomik ke Firebase Firestore dengan pemisahan privasi kontak pembeli.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          noValidate
        >
          <section
            aria-labelledby="buyer-form-heading"
            className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-6"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
              <h2 id="buyer-form-heading" className="text-title-lg text-light-on-surface">
                Data Pembeli &amp; Pengiriman
              </h2>
              <span className="text-label-md text-light-on-surface-variant">Wajib diisi</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label htmlFor="customer-name" className="text-label-lg text-light-on-surface">
                  Nama Lengkap
                </label>
                <input
                  id="customer-name"
                  name="customer_name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masukkan nama lengkap penerima"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-email" className="text-label-lg text-light-on-surface">
                  Alamat Email
                </label>
                <input
                  id="customer-email"
                  name="customer_email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="customer-phone" className="text-label-lg text-light-on-surface">
                  Nomor Telepon (WhatsApp)
                </label>
                <input
                  id="customer-phone"
                  name="customer_phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="08xx-xxxx-xxxx"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="md:col-span-2 flex flex-col gap-1.5">
                <label htmlFor="shipping-address" className="text-label-lg text-light-on-surface">
                  Alamat Pengiriman Lengkap
                </label>
                <textarea
                  id="shipping-address"
                  name="shipping_address"
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, dan kode pos"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-2 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary">
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-label-lg">Privasi Data &amp; Midtrans Snap</span>
              </div>
              <p className="text-body-md text-light-on-surface-variant">
                Email, telepon, dan alamat disimpan pada subkoleksi privat Firestore yang hanya dapat diakses oleh Administrator terverifikasi.
              </p>
            </div>

            {errorBanner && (
              <p
                role="alert"
                className="text-body-md bg-light-error-container text-light-on-error-container px-4 py-3 rounded-DEFAULT"
              >
                {errorBanner}
              </p>
            )}
          </section>

          <aside
            aria-labelledby="order-summary-heading"
            className="lg:col-span-5 lg:sticky lg:top-24 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
          >
            <h2
              id="order-summary-heading"
              className="text-title-lg text-light-on-surface pb-3 border-b border-light-outline-variant"
            >
              Ringkasan Pesanan
            </h2>

            {loadingProducts ? (
              <div className="h-24 rounded bg-light-surface-container-low animate-pulse" />
            ) : enrichedItems.length === 0 && !createdOrder ? (
              <div className="py-4 text-center flex flex-col gap-2">
                <p className="text-body-md text-light-on-surface-variant">
                  Keranjang belanja Anda kosong.
                </p>
                <Link href="/" className="text-label-md text-light-primary hover:underline">
                  Kembali ke Katalog
                </Link>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {enrichedItems.map(({ product, quantity, subtotal }) => (
                  <li key={product.id} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-md overflow-hidden bg-light-surface-container-low shrink-0">
                        <ProductImage src={product.image_url} alt={product.name} />
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-label-lg text-light-on-surface truncate">
                          {product.name}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {quantity} x {formatIDR(product.price)}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {formatIDR(subtotal)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-md text-light-on-surface-variant">
                  Subtotal Produk ({totalQty} unit)
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {formatIDR(createdOrder ? createdOrder.totalAmount : totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-body-md text-light-on-surface-variant">Validasi Harga</span>
                <span className="text-label-md text-success">Firebase Firestore</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-4 border-t border-light-outline-variant">
              <span className="text-title-md text-light-on-surface">Total Pembayaran</span>
              <span className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {formatIDR(createdOrder ? createdOrder.totalAmount : totalAmount)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || loadingProducts || (enrichedItems.length === 0 && !createdOrder)}
              className="w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary focus-visible:ring-offset-2 px-6 py-3.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
            >
              <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {submitting ? 'Menyimpan ke Firestore...' : 'Konfirmasi & Bayar via Midtrans'}
              </span>
            </button>

            <p className="text-label-md text-light-on-surface-variant text-center">
              Mode simulasi Sandbox Midtrans berjalan langsung ke Firebase Firestore tanpa backend Next.js.
            </p>
          </aside>
        </form>

        {createdOrder && (
          <section
            aria-live="polite"
            className="bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 flex flex-wrap items-center justify-between gap-6"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                <h2 className="text-title-lg text-light-on-surface">
                  Pesanan Dibuat — Snap Token Siap
                </h2>
              </div>
              <p className="text-body-md text-light-on-surface-variant">
                Nomor Pesanan:{' '}
                <span className="font-mono text-mono-md text-light-on-surface">
                  {createdOrder.orderNumber}
                </span>{' '}
                · Snap Token:{' '}
                <span className="font-mono text-mono-md text-light-on-surface">
                  {createdOrder.snapToken}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSnapModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 border border-light-primary text-light-primary hover:bg-light-surface-container-low px-5 py-2.5 rounded-DEFAULT text-label-lg transition-colors cursor-pointer"
              >
                <span>Buka Midtrans Snap</span>
              </button>
              <Link
                href={`/payment/${createdOrder.orderNumber}`}
                className="inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-5 py-2.5 rounded-DEFAULT text-label-lg transition-colors"
              >
                <span>Lihat Status Pembayaran</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </main>

      {snapModalOpen && createdOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="snap-modal-title"
          className="fixed inset-0 z-50 bg-light-inverse-surface/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-md w-full p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-light-outline-variant">
              <div className="flex flex-col gap-0.5">
                <h2 id="snap-modal-title" className="text-title-lg text-light-on-surface">
                  Midtrans Snap Checkout
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {createdOrder.orderNumber} · {formatIDR(createdOrder.totalAmount)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSnapModalOpen(false)}
                aria-label="Tutup jendela pembayaran"
                className="p-1 rounded-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-label-md text-light-on-surface-variant">
                Pilih Metode Pembayaran (Sandbox Firebase):
              </span>
              {SNAP_PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedMethod(method.id)}
                  className={`text-left p-3 rounded-DEFAULT border transition-colors cursor-pointer ${
                    selectedMethod === method.id
                      ? 'border-light-primary bg-light-surface-container-low'
                      : 'border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <div className="text-label-lg text-light-on-surface">{method.title}</div>
                  <div className="text-label-md text-light-on-surface-variant">{method.desc}</div>
                </button>
              ))}
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-label-md text-light-on-surface-variant">
                Simulasi pembayaran mencatat notifikasi langsung ke subkoleksi Firestore. Untuk produksi, pindahkan verifikasi webhook Midtrans ke Firebase Cloud Functions.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={processingSnap}
                onClick={() => handleCompleteSandboxPayment('paid')}
                className="w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-5 py-3 rounded-DEFAULT text-label-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {processingSnap ? 'Menyimpan ke Firestore...' : `Bayar Sekarang (${selectedMethod})`}
              </button>
              <button
                type="button"
                disabled={processingSnap}
                onClick={() => handleCompleteSandboxPayment('pending')}
                className="w-full inline-flex items-center justify-center gap-2 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-5 py-2.5 rounded-DEFAULT text-label-md transition-colors cursor-pointer disabled:opacity-60"
              >
                Simpan sebagai Menunggu Pembayaran (Pending)
              </button>
            </div>
          </div>
        </div>
      )}

      <StoreFooter compact maxWidthClass="max-w-6xl" />
    </div>
  );
}
