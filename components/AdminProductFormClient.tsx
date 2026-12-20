'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Save, Trash2 } from 'lucide-react';
import type { Product, ProductCategory } from '@/lib/types';
import {
  createProductAdmin,
  deactivateProductAdmin,
  fetchProductById,
  updateProductAdmin,
} from '@/lib/store';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminHeader } from './AdminHeader';
import { AdminFooter } from './AdminFooter';
import { ProductImage } from './ProductImage';

interface AdminProductFormClientProps {
  mode: 'create' | 'edit';
  productId?: string;
}

function AdminProductFormInner({ mode, productId }: AdminProductFormClientProps) {
  const isEdit = mode === 'edit' && Boolean(productId);

  const [initialProduct, setInitialProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [notFoundState, setNotFoundState] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Headphone');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !productId) return;
    let active = true;
    fetchProductById(productId)
      .then((prod) => {
        if (!active) return;
        if (!prod) {
          setNotFoundState(true);
          return;
        }
        setInitialProduct(prod);
        setName(prod.name);
        setSku(prod.sku);
        setCategory(prod.category);
        setPrice(String(prod.price));
        setStock(String(prod.stock));
        setImageUrl(prod.image_url);
        setDescription(prod.description);
        setIsActive(prod.is_active);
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
  }, [isEdit, productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || price === '' || stock === '') {
      setErrorMsg('Mohon lengkapi nama produk, harga, stok, dan deskripsi.');
      setSuccessMsg(null);
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (isEdit && productId) {
        const updated = await updateProductAdmin(productId, {
          name: name.trim(),
          sku: sku.trim() || undefined,
          category,
          price: Number(price),
          stock: Number(stock),
          image_url: imageUrl.trim() || undefined,
          description: description.trim(),
          is_active: isActive,
        });
        setInitialProduct(updated);
        setSuccessMsg('Perubahan data produk dan stok berhasil disimpan ke Firestore.');
      } else {
        await createProductAdmin({
          name: name.trim(),
          sku: sku.trim() || undefined,
          category,
          price: Number(price),
          stock: Number(stock),
          image_url: imageUrl.trim() || undefined,
          description: description.trim(),
          is_active: isActive,
        });
        setSuccessMsg('Produk baru berhasil disimpan ke katalog Firebase Firestore.');
        setName('');
        setSku('');
        setPrice('');
        setStock('');
        setImageUrl('');
        setDescription('');
        setIsActive(true);
      }
    } catch {
      setErrorMsg('Gagal menyimpan data produk ke Firebase Firestore.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!isEdit || !productId) return;
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deactivateProductAdmin(productId);
      setIsActive(false);
      setSuccessMsg('Produk dinonaktifkan dari katalog pembeli (FR-048).');
    } catch {
      setErrorMsg('Gagal menonaktifkan produk di Firestore.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <AdminHeader activeNav="products" />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
          <div className="h-96 rounded-lg bg-light-surface-container-low animate-pulse" />
        </main>
        <AdminFooter current="products" />
      </div>
    );
  }

  if (isEdit && (notFoundState || !initialProduct)) {
    return (
      <div className="min-h-screen flex flex-col">
        <AdminHeader activeNav="products" />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Produk tidak ditemukan
          </h1>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 bg-light-tertiary text-light-on-tertiary px-6 py-2.5 rounded-DEFAULT text-label-lg"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Daftar Produk</span>
          </Link>
        </main>
        <AdminFooter current="products" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader activeNav="products" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-2">
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 text-light-primary hover:underline w-fit text-label-md"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Daftar Produk</span>
            </Link>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {isEdit && initialProduct
                ? `Edit Produk: ${initialProduct.name}`
                : 'Tambah Produk Baru'}
            </h1>
            {!isEdit && (
              <p className="text-body-md text-light-on-surface-variant">
                Lengkapi informasi produk agar siap disimpan ke Firebase Firestore dan ditampilkan kepada pembeli.
              </p>
            )}
          </div>
          {isEdit && initialProduct && (
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              ID: {initialProduct.sku}
            </span>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6"
          noValidate
        >
          {isEdit && initialProduct && (
            <div className="flex items-center gap-4 pb-6 border-b border-light-outline-variant">
              <div className="w-20 h-20 rounded-DEFAULT overflow-hidden shrink-0 bg-light-surface-container-low">
                <ProductImage
                  src={imageUrl || initialProduct.image_url}
                  alt={name || initialProduct.name}
                />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-title-md text-light-on-surface">
                  Pratinjau Gambar Saat Ini
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant truncate max-w-md">
                  {imageUrl || initialProduct.image_url}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="prod-name" className="text-label-lg text-light-on-surface">
                Nama Produk
              </label>
              <input
                id="prod-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: LunaMonitor M2 Open-Back"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-category" className="text-label-lg text-light-on-surface">
                Kategori
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              >
                <option value="Headphone">Headphone &amp; IEM</option>
                <option value="DAC">DAC &amp; Amplifier</option>
                <option value="Speaker">Speaker &amp; Kabel</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-sku" className="text-label-lg text-light-on-surface">
                SKU (Opsional)
              </label>
              <input
                id="prod-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Contoh: LNA-HP-M2"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-price" className="text-label-lg text-light-on-surface">
                Harga Produk (IDR)
              </label>
              <input
                id="prod-price"
                name="price"
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2150000"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-stock" className="text-label-lg text-light-on-surface">
                {isEdit ? 'Stok Tersedia (Unit)' : 'Jumlah Stok Awal'}
              </label>
              <input
                id="prod-stock"
                name="stock"
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="12"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="prod-image" className="text-label-lg text-light-on-surface">
                URL Gambar Produk
              </label>
              <input
                id="prod-image"
                name="image_url"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... atau biarkan kosong untuk gambar default"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="prod-desc" className="text-label-lg text-light-on-surface">
                Deskripsi Produk
              </label>
              <textarea
                id="prod-desc"
                name="description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan spesifikasi akustik, konektivitas, dan kelengkapan dalam paket..."
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT px-4 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
              />
            </div>
          </div>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT p-4 flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <label htmlFor="prod-active" className="text-label-lg text-light-on-surface">
                Status Aktif di Katalog
              </label>
              <span className="text-body-md text-light-on-surface-variant">
                {isEdit
                  ? 'Nonaktifkan sementara untuk menyembunyikan produk dari pembeli tanpa menghapus riwayat transaksi.'
                  : 'Hanya produk berstatus aktif yang ditampilkan kepada pembeli.'}
              </span>
            </div>
            <input
              id="prod-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-5 h-5 rounded-sm border-light-outline-variant text-light-tertiary accent-light-tertiary focus:ring-light-tertiary shrink-0"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="bg-light-error-container text-light-on-error-container rounded-DEFAULT px-4 py-2.5 text-body-md"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <div
              role="status"
              className="bg-success-container text-on-success-container rounded-DEFAULT px-4 py-2.5 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-body-md">{successMsg}</span>
            </div>
          )}

          <div
            className={`flex flex-wrap items-center gap-4 pt-4 border-t border-light-outline-variant ${
              isEdit ? 'justify-between' : 'justify-end'
            }`}
          >
            {isEdit && (
              <button
                type="button"
                disabled={saving}
                onClick={handleDeactivate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border border-light-error text-light-error hover:bg-light-error-container text-label-md transition-colors cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hapus / Nonaktifkan Produk</span>
              </button>
            )}

            <div className="flex items-center gap-3">
              <Link
                href="/admin/products"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container text-label-lg transition-colors"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:opacity-60 px-6 py-2.5 rounded-DEFAULT text-label-lg transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Menyimpan...'
                    : isEdit
                      ? 'Simpan Perubahan'
                      : 'Simpan Produk Baru'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </main>

      <AdminFooter current="products" />
    </div>
  );
}

export function AdminProductFormClient(props: AdminProductFormClientProps) {
  return (
    <AdminAuthGuard>
      <AdminProductFormInner {...props} />
    </AdminAuthGuard>
  );
}
