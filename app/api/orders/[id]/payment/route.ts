import { NextRequest, NextResponse } from 'next/server';
import { getSessionAccount } from '@/lib/server/auth';
import { readDb, stripPrivateOrderFields, writeDb } from '@/lib/server/db';
import type { OrderStatus, PaymentStatus } from '@/lib/types';

type SimulatedPaymentState =
  | 'paid'
  | 'pending'
  | 'failed'
  | 'expired'
  | 'cancelled';

function stateToStatus(state: SimulatedPaymentState): {
  paymentStatus: PaymentStatus;
  transactionStatus: string;
  nextOrderStatus?: OrderStatus;
} {
  switch (state) {
    case 'paid':
      return { paymentStatus: 'Paid', transactionStatus: 'settlement' };
    case 'pending':
      return {
        paymentStatus: 'Pending',
        transactionStatus: 'pending',
        nextOrderStatus: 'New',
      };
    case 'failed':
      return {
        paymentStatus: 'Failed',
        transactionStatus: 'deny',
        nextOrderStatus: 'Cancelled',
      };
    case 'expired':
      return {
        paymentStatus: 'Expired',
        transactionStatus: 'expire',
        nextOrderStatus: 'Cancelled',
      };
    case 'cancelled':
      return {
        paymentStatus: 'Cancelled',
        transactionStatus: 'cancel',
        nextOrderStatus: 'Cancelled',
      };
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      state?: SimulatedPaymentState;
      paymentType?: string;
    };

    const state = body.state;
    if (
      state !== 'paid' &&
      state !== 'pending' &&
      state !== 'failed' &&
      state !== 'expired' &&
      state !== 'cancelled'
    ) {
      return NextResponse.json(
        { error: 'Status simulasi pembayaran tidak valid.' },
        { status: 400 }
      );
    }

    const session = await getSessionAccount();
    const isAdminUser = session?.role === 'admin';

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

    const current = db.orders[index];
    const { paymentStatus, transactionStatus, nextOrderStatus } =
      stateToStatus(state);
    const nowIso = new Date().toISOString();

    let nextStockDeducted = current.stock_deducted;

    // Server-side atomic stock update
    if (state === 'paid' && !current.stock_deducted) {
      for (const item of current.items) {
        const pIdx = db.products.findIndex((p) => p.id === item.product_id);
        if (pIdx !== -1) {
          db.products[pIdx] = {
            ...db.products[pIdx],
            stock: Math.max(0, db.products[pIdx].stock - item.quantity),
            updated_at: nowIso,
          };
        }
      }
      nextStockDeducted = true;
    } else if (
      (state === 'expired' || state === 'failed' || state === 'cancelled') &&
      current.stock_deducted
    ) {
      for (const item of current.items) {
        const pIdx = db.products.findIndex((p) => p.id === item.product_id);
        if (pIdx !== -1) {
          db.products[pIdx] = {
            ...db.products[pIdx],
            stock: db.products[pIdx].stock + item.quantity,
            updated_at: nowIso,
          };
        }
      }
      nextStockDeducted = false;
    }

    const resolvedOrderStatus: OrderStatus =
      state === 'paid'
        ? current.order_status === 'Cancelled'
          ? 'New'
          : current.order_status
        : nextOrderStatus || current.order_status;

    const paymentType = (
      body.paymentType ||
      current.payment.payment_type ||
      'QRIS (GoPay)'
    ).slice(0, 64);

    const updatedOrder = {
      ...current,
      payment_status: paymentStatus,
      order_status: resolvedOrderStatus,
      stock_deducted: nextStockDeducted,
      payment: {
        ...current.payment,
        payment_type: paymentType,
        gross_amount: current.total_amount,
        transaction_status: transactionStatus,
        fraud_status: state === 'failed' ? 'deny' : 'accept',
        paid_at: state === 'paid' ? nowIso : null,
        updated_at: nowIso,
      },
      updated_at: nowIso,
    };

    db.orders[index] = updatedOrder;
    db.notifications.unshift({
      id: `notif-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      order_number: current.order_number,
      transaction_id: current.payment.transaction_id,
      transaction_status: transactionStatus,
      payment_type: paymentType,
      gross_amount: `${current.total_amount}.00`,
      verification_status: isAdminUser ? 'verified' : 'sandbox_simulated',
      received_at: nowIso,
    });
    db.meta.lastWebhookAt = nowIso;
    db.meta.updated_at = nowIso;
    writeDb(db);

    return NextResponse.json({
      order: isAdminUser ? updatedOrder : stripPrivateOrderFields(updatedOrder),
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses simulasi pembayaran.' },
      { status: 400 }
    );
  }
}
