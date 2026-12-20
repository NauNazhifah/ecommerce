import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAccount } from '@/lib/server/auth';
import {
  categoryToLabel,
  defaultImageForCategory,
  readDb,
  slugifyProductId,
  writeDb,
} from '@/lib/server/db';
import type { Product, ProductCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  const showAll = req.nextUrl.searchParams.get('all') === '1';
  if (showAll) {
    const adminCheck = await requireAdminAccount();
    if (!adminCheck.ok) return adminCheck.response;
    const db = readDb();
    const products = [...db.products].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
    return NextResponse.json({ products });
  }

  const db = readDb();
  const products = db.products
    .filter((p) => p.is_active)
    .sort((a, b) => a.name.localeCompare(b.name));
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  try {
    const body = (await req.json()) as {
      name?: string;
      sku?: string;
      category?: ProductCategory;
      price?: number;
      stock?: number;
      image_url?: string;
      description?: string;
      is_active?: boolean;
    };

    const cleanName = (body.name ?? '').trim().slice(0, 160);
    if (cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Nama produk minimal 2 karakter.' },
        { status: 400 }
      );
    }

    const category: ProductCategory =
      body.category === 'DAC' || body.category === 'Speaker'
        ? body.category
        : 'Headphone';
    const cleanDesc = (body.description ?? '').trim().slice(0, 2000);
    const cleanShort = cleanDesc.slice(0, 140);
    const cleanSku = (
      body.sku?.trim() ||
      `LNA-${category.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`
    ).slice(0, 64);
    const cleanImage = (
      body.image_url?.trim() || defaultImageForCategory(category)
    ).slice(0, 1000);
    const cleanPrice = Math.max(
      0,
      Math.min(1000000000, Math.round(Number(body.price) || 0))
    );
    const cleanStock = Math.max(
      0,
      Math.min(1000000, Math.floor(Number(body.stock) || 0))
    );
    const now = new Date().toISOString();
    const id = slugifyProductId(cleanName);

    const product: Product = {
      id,
      sku: cleanSku,
      name: cleanName,
      category,
      categoryLabel: categoryToLabel(category),
      shortDescription: cleanShort,
      description: cleanDesc,
      price: cleanPrice,
      stock: cleanStock,
      image_url: cleanImage,
      is_active: Boolean(body.is_active),
      specs: [
        { label: 'Kategori', value: categoryToLabel(category) },
        { label: 'SKU', value: cleanSku },
        { label: 'Garansi', value: 'Resmi 1 Tahun' },
      ],
      packageContents: [
        `Unit ${cleanName} original LunaAudio`,
        'Kartu garansi resmi & panduan penggunaan',
      ],
      created_at: now,
      updated_at: now,
    };

    const db = readDb();
    db.products.unshift(product);
    writeDb(db);

    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal menambahkan produk.' },
      { status: 400 }
    );
  }
}
