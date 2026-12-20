'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingCart } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatIDR, getStockBadge } from '@/lib/format';
import { fetchActiveProducts, fetchProductById } from '@/lib/store';
import { useCart } from './CartProvider';
import { StoreHeader } from './StoreHeader';
import { StoreFooter } from './StoreFooter';
import { ProductImage } from './ProductImage';

interface ProductDetailClientProps {
  productId: string;
}

export function ProductDetailClient({ productId }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);
  const [qty, setQty] = useState(1);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchProductById(productId), fetchActiveProducts()])
      .then(([prod, actives]) => {
        if (!active) return;
        if (!prod) {
          setNotFoundState(true);
          return;
        }
        setProduct(prod);
        setQty(prod.stock > 0 ? 1 : 0);
        setRelated(actives.filter((p) => p.id !== prod.id).slice(0, 3));
      })
      .catch(() => {
        if (!active) return;
        setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <StoreHeader activeNav="catalog" />
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-6 aspect-square rounded-lg bg-light-surface-container-low" />
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="h-5 w-32 rounded bg-light-surface-container-low" />
              <div className="h-10 w-3/4 rounded bg-light-surface-container-low" />
              <div className="h-8 w-44 rounded bg-light-surface-container-low" />
              <div className="h-32 w-full rounded bg-light-surface-container-low" />
            </div>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  if (notFoundState || !product) {
    return (
      <div className="min-h-screen flex flex-col">
        <StoreHeader activeNav="catalog" />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Produk tidak ditemukan
          </h1>
          <p className="text-body-md text-light-on-surface-variant">
            Produk mungkin tidak tersedia atau telah dinonaktifkan oleh administrator.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-6 py-2.5 rounded-DEFAULT text-label-lg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Katalog</span>
          </Link>
        </main>
        <StoreFooter />
      </div>
    );
  }

  const stockBadge = getStockBadge(product.stock);
  const outOfStock = product.stock <= 0 || !product.is_active;

  const updateQty = (raw: string | number) => {
    if (outOfStock) return;
    const parsed = typeof raw === 'number' ? raw : Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      setQty(1);
      setValidationMsg(null);
      return;
    }
    if (parsed > product.stock) {
      setQty(product.stock);
      setValidationMsg(
        `Jumlah pembelian tidak dapat melebihi stok yang tersedia (${product.stock} unit).`
      );
      return;
    }
    setQty(parsed);
    setValidationMsg(null);
  };

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem(product.id, qty, product.stock, product.name);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <StoreHeader activeNav="catalog" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-12">
        {/* Breadcrumb & Back Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant"
        >
          <ol className="flex items-center gap-2 text-body-md text-light-on-surface-variant">
            <li>
              <Link href="/" className="text-label-md hover:text-light-primary transition-colors">
                Katalog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/?category=${encodeURIComponent(product.category)}`}
                className="text-label-md hover:text-light-primary transition-colors"
              >
                {product.categoryLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">
              <span className="text-label-md text-light-on-surface">{product.name}</span>
            </li>
          </ol>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-light-primary hover:underline text-label-md whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Katalog</span>
          </Link>
        </nav>

        {/* Product Showcase Grid */}
        <section
          aria-labelledby="product-title"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4">
              <div className="w-full aspect-square rounded-md bg-light-surface-container-low overflow-hidden">
                <ProductImage
                  src={product.image_url}
                  alt={`${product.name} tampak produk`}
                  className={`w-full h-full object-cover ${outOfStock ? 'opacity-80' : ''}`}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {product.specs.slice(0, 3).map((spec) => (
                <div
                  key={spec.label}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1"
                >
                  <span className="text-label-md text-light-on-surface-variant">{spec.label}</span>
                  <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  SKU: {product.sku}
                </span>
                <span
                  role="status"
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-label-md whitespace-nowrap ${stockBadge.className}`}
                >
                  {product.stock > 0 ? `Stok Tersedia (${product.stock} unit)` : 'Stok Habis'}
                </span>
              </div>

              <h1
                id="product-title"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance"
              >
                {product.name}
              </h1>

              <p className="font-mono text-headline-md text-light-on-surface tabular-nums">
                {formatIDR(product.price)}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
              <h2 className="text-title-md text-light-on-surface">Deskripsi Produk</h2>
              <p className="text-body-lg text-light-on-surface-variant max-w-prose">
                {product.description}
              </p>
              {product.longDescription && (
                <p className="text-body-md text-light-on-surface-variant max-w-prose">
                  {product.longDescription}
                </p>
              )}
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              {outOfStock ? (
                <div className="flex flex-col gap-2">
                  <p className="text-title-md text-light-error">Produk saat ini tidak tersedia</p>
                  <p className="text-body-md text-light-on-surface-variant">
                    {!product.is_active
                      ? 'Produk ini sedang dinonaktifkan sementara oleh administrator.'
                      : 'Stok produk sedang habis. Silakan periksa kembali secara berkala atau pilih perangkat serupa di bawah.'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <label htmlFor="qty-input" className="text-label-lg text-light-on-surface">
                        Jumlah Pembelian
                      </label>
                      <span className="text-label-md text-light-on-surface-variant">
                        Maksimal pembelian:{' '}
                        <span className="font-mono text-mono-sm tabular-nums">{product.stock}</span>{' '}
                        unit
                      </span>
                    </div>

                    <div className="inline-flex items-center border border-light-outline-variant rounded-DEFAULT bg-light-surface-container-low">
                      <button
                        type="button"
                        onClick={() => updateQty(qty - 1)}
                        disabled={qty <= 1}
                        aria-label="Kurangi jumlah produk"
                        className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container rounded-l-DEFAULT transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <input
                        id="qty-input"
                        type="number"
                        min={1}
                        max={product.stock}
                        value={qty}
                        onChange={(e) => updateQty(e.target.value)}
                        aria-label="Jumlah produk"
                        className="w-14 text-center border-0 bg-transparent font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none focus:ring-0"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (qty + 1 > product.stock) {
                            setValidationMsg(
                              `Jumlah pembelian tidak dapat melebihi stok yang tersedia (${product.stock} unit).`
                            );
                            return;
                          }
                          updateQty(qty + 1);
                        }}
                        disabled={qty >= product.stock}
                        aria-label="Tambah jumlah produk"
                        className="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container rounded-r-DEFAULT transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {validationMsg && (
                    <p role="alert" className="text-label-md text-light-error">
                      {validationMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                    <span className="text-body-md text-light-on-surface-variant">Subtotal</span>
                    <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                      {formatIDR(product.price * qty)}
                    </span>
                  </div>
                </>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:bg-light-surface-container-high disabled:text-light-on-surface-variant disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary focus-visible:ring-offset-2 px-6 py-3.5 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}</span>
                </button>

                <Link
                  href="/cart"
                  className="inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low px-6 py-3.5 rounded-DEFAULT text-label-lg transition-colors duration-150 whitespace-nowrap"
                >
                  Lihat Keranjang
                </Link>
              </div>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-4 flex flex-col gap-2">
              <h3 className="text-label-lg text-light-on-surface">Kelengkapan &amp; Garansi</h3>
              <ul className="flex flex-col gap-1.5 text-body-md text-light-on-surface-variant">
                {product.packageContents.map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="flex flex-col gap-6 pt-6 border-t border-light-outline-variant"
          >
            <h2 id="related-heading" className="font-headline text-headline-md text-light-on-surface">
              Pasangan Perangkat yang Sering Dipilih
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.id}`}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex items-center gap-4 hover:border-light-primary transition-colors duration-150"
                >
                  <div className="w-20 h-20 rounded-md overflow-hidden bg-light-surface-container-low shrink-0">
                    <ProductImage src={item.image_url} alt={item.name} />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-title-md text-light-on-surface truncate">
                      {item.name}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {formatIDR(item.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
