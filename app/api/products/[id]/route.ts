import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAccount } from '@/lib/server/auth';
import { categoryToLabel, readDb, writeDb } from '@/lib/server/db';
import type { ProductCategory } from '@/lib/types';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    return NextResponse.json(
      { error: 'Produk tidak ditemukan.' },
      { status: 404 }
    );
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  try {
    const { id } = await context.params;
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

    const db = readDb();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const current = db.products[index];
    const nextCategory: ProductCategory =
      body.category === 'Headphone' ||
      body.category === 'DAC' ||
      body.category === 'Speaker'
        ? body.category
        : current.category;
    const nextDesc =
      typeof body.description === 'string'
        ? body.description.trim().slice(0, 2000)
        : current.description;

    const updated = {
      ...current,
      name:
        typeof body.name === 'string' && body.name.trim()
          ? body.name.trim().slice(0, 160)
          : current.name,
      sku:
        typeof body.sku === 'string' && body.sku.trim()
          ? body.sku.trim().slice(0, 64)
          : current.sku,
      category: nextCategory,
      categoryLabel: categoryToLabel(nextCategory),
      price:
        typeof body.price === 'number'
          ? Math.max(0, Math.min(1000000000, Math.round(body.price)))
          : current.price,
      stock:
        typeof body.stock === 'number'
          ? Math.max(0, Math.min(1000000, Math.floor(body.stock)))
          : current.stock,
      image_url:
        typeof body.image_url === 'string' && body.image_url.trim()
          ? body.image_url.trim().slice(0, 1000)
          : current.image_url,
      description: nextDesc,
      shortDescription: nextDesc.slice(0, 140),
      is_active:
        typeof body.is_active === 'boolean' ? body.is_active : current.is_active,
      updated_at: new Date().toISOString(),
    };

    db.products[index] = updated;
    writeDb(db);
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui produk.' },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  const { id } = await context.params;
  const db = readDb();
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json(
      { error: 'Produk tidak ditemukan.' },
      { status: 404 }
    );
  }

  db.products[index] = {
    ...db.products[index],
    is_active: false,
    updated_at: new Date().toISOString(),
  };
  writeDb(db);

  return NextResponse.json({ ok: true, product: db.products[index] });
}
