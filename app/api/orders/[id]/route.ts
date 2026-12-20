import { NextRequest, NextResponse } from 'next/server';
import { getSessionAccount, requireAdminAccount } from '@/lib/server/auth';
import { readDb, stripPrivateOrderFields, writeDb } from '@/lib/server/db';
import type { OrderStatus } from '@/lib/types';

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'New',
  'Processing',
  'Shipped',
  'Completed',
  'Cancelled',
];

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const cleanId = id.trim();
  const includeDetail = req.nextUrl.searchParams.get('detail') === '1';

  const db = readDb();
  const order = db.orders.find(
    (o) => o.order_number === cleanId || o.id === cleanId
  );
  if (!order) {
    return NextResponse.json(
      { error: 'Pesanan tidak ditemukan.' },
      { status: 404 }
    );
  }

  if (includeDetail) {
    const adminCheck = await requireAdminAccount();
    if (!adminCheck.ok) return adminCheck.response;
    const notifications = db.notifications
      .filter((n) => n.order_number === order.order_number)
      .sort(
        (a, b) =>
          new Date(b.received_at).getTime() - new Date(a.received_at).getTime()
      );
    return NextResponse.json({ order, notifications });
  }

  const session = await getSessionAccount();
  if (session?.role === 'admin') {
    return NextResponse.json({ order });
  }
  return NextResponse.json({ order: stripPrivateOrderFields(order) });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await requireAdminAccount();
  if (!adminCheck.ok) return adminCheck.response;

  try {
    const { id } = await context.params;
    const body = (await req.json()) as { order_status?: OrderStatus };
    if (!body.order_status || !VALID_ORDER_STATUSES.includes(body.order_status)) {
      return NextResponse.json(
        { error: 'Status pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const db = readDb();
    const index = db.orders.findIndex(
      (o) => o.order_number === id || o.id === id
    );
    if (index === -1) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    db.orders[index] = {
      ...db.orders[index],
      order_status: body.order_status,
      updated_at: new Date().toISOString(),
    };
    writeDb(db);

    return NextResponse.json({ order: db.orders[index] });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memperbarui status pesanan.' },
      { status: 400 }
    );
  }
}
