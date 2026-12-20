import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAccount } from '@/lib/server/auth';
import {
  generateOrderNumber,
  readDb,
  stripPrivateOrderFields,
  writeDb,
} from '@/lib/server/db';
import type { Order, OrderItem } from '@/lib/types';

export async function GET() {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  const db = readDb();
  const orders = [...db.orders]
    .map(stripPrivateOrderFields)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customer_name?: string;
      customer_email?: string;
      customer_phone?: string;
      shipping_address?: string;
      items?: { productId: string; quantity: number }[];
    };

    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length || items.length > 50) {
      return NextResponse.json(
        { error: 'Jumlah item pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const orderItems: OrderItem[] = [];
    let totalAmount = 0;
    const orderNumber = generateOrderNumber();

    for (const entry of items) {
      const qty = Math.floor(Number(entry.quantity) || 0);
      if (qty < 1) {
        return NextResponse.json(
          { error: 'Jumlah pembelian minimal 1 unit.' },
          { status: 400 }
        );
      }
      const product = db.products.find((p) => p.id === entry.productId);
      if (!product || !product.is_active) {
        return NextResponse.json(
          { error: 'Salah satu produk tidak ditemukan atau sedang nonaktif.' },
          { status: 400 }
        );
      }
      if (product.stock < qty) {
        return NextResponse.json(
          {
            error: `Stok ${product.name} tidak mencukupi (tersisa ${product.stock} unit).`,
          },
          { status: 409 }
        );
      }

      const subtotal = product.price * qty;
      totalAmount += subtotal;
      orderItems.push({
        id: `oi-${entry.productId}-${Date.now().toString(36)}`,
        order_id: orderNumber,
        product_id: product.id,
        product_name: product.name,
        image_url: product.image_url,
        price: product.price,
        quantity: qty,
        subtotal,
      });
    }

    const transactionId = `TRX-MID-${Math.floor(1000000 + Math.random() * 8999999)}`;
    const snapToken = `snap-tok-${Math.random().toString(16).slice(2, 10)}`;
    const nowIso = new Date().toISOString();

    const order: Order = {
      id: orderNumber,
      order_number: orderNumber,
      customer_name: (body.customer_name ?? '').trim().slice(0, 120),
      customer_email: (body.customer_email ?? '').trim().slice(0, 160),
      customer_phone: (body.customer_phone ?? '').trim().slice(0, 40),
      shipping_address: (body.shipping_address ?? '').trim().slice(0, 500),
      total_amount: totalAmount,
      payment_status: 'Pending',
      order_status: 'New',
      stock_deducted: false,
      items: orderItems,
      payment: {
        transaction_id: transactionId,
        snap_token: snapToken,
        payment_type: 'QRIS (GoPay)',
        gross_amount: totalAmount,
        transaction_status: 'pending',
        fraud_status: 'accept',
        paid_at: null,
        updated_at: nowIso,
      },
      created_at: nowIso,
      updated_at: nowIso,
    };

    db.orders.unshift(order);
    db.meta.orderSequence += 1;
    db.meta.updated_at = nowIso;
    writeDb(db);

    return NextResponse.json(
      {
        orderId: orderNumber,
        orderNumber,
        transactionId,
        totalAmount,
        snapToken,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat pesanan.' },
      { status: 400 }
    );
  }
}
