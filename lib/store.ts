'use client';

import type {
  Order,
  OrderStatus,
  PaymentNotificationLog,
  Product,
  ProductCategory,
  StoreMeta,
} from '@/lib/types';

export interface ProductWriteInput {
  name: string;
  sku?: string;
  category: ProductCategory;
  price: number;
  stock: number;
  image_url?: string;
  description: string;
  is_active: boolean;
}

export interface CheckoutInput {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  items: { productId: string; quantity: number }[];
}

export interface CreatedCheckoutOrder {
  orderId: string;
  orderNumber: string;
  transactionId: string;
  totalAmount: number;
  snapToken: string;
}

export type SimulatedPaymentState =
  | 'paid'
  | 'pending'
  | 'failed'
  | 'expired'
  | 'cancelled';

async function readJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status}).`);
  }
  return data;
}

// ---------- Products ----------

export async function fetchActiveProducts(): Promise<Product[]> {
  const res = await fetch('/api/products', { cache: 'no-store' });
  const data = await readJson<{ products: Product[] }>(res);
  return data.products;
}

export async function fetchProductById(productId: string): Promise<Product | null> {
  const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  const data = await readJson<{ product: Product }>(res);
  return data.product;
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const res = await fetch('/api/products?all=1', { cache: 'no-store' });
  const data = await readJson<{ products: Product[] }>(res);
  return data.products;
}

export async function createProductAdmin(input: ProductWriteInput): Promise<Product> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await readJson<{ product: Product }>(res);
  return data.product;
}

export async function updateProductAdmin(
  productId: string,
  patch: Partial<ProductWriteInput>
): Promise<Product> {
  const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await readJson<{ product: Product }>(res);
  return data.product;
}

export async function deactivateProductAdmin(productId: string): Promise<void> {
  const res = await fetch(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
  await readJson<{ ok: boolean }>(res);
}

// ---------- Checkout & Orders ----------

export async function createOrderCheckout(
  input: CheckoutInput
): Promise<CreatedCheckoutOrder> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return readJson<CreatedCheckoutOrder>(res);
}

export async function fetchPublicOrderById(
  orderNumber: string
): Promise<Order | null> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber.trim())}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  const data = await readJson<{ order: Order }>(res);
  return data.order;
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  const res = await fetch('/api/orders', { cache: 'no-store' });
  const data = await readJson<{ orders: Order[] }>(res);
  return data.orders;
}

export async function fetchOrderDetailAdmin(orderNumber: string): Promise<{
  order: Order;
  notifications: PaymentNotificationLog[];
} | null> {
  const res = await fetch(
    `/api/orders/${encodeURIComponent(orderNumber.trim())}?detail=1`,
    { cache: 'no-store' }
  );
  if (res.status === 404) return null;
  return readJson<{ order: Order; notifications: PaymentNotificationLog[] }>(res);
}

export async function updateOrderStatusAdmin(
  orderNumber: string,
  orderStatus: OrderStatus
): Promise<Order> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order_status: orderStatus }),
  });
  const data = await readJson<{ order: Order }>(res);
  return data.order;
}

export async function applyPaymentStatusSimulation(
  orderNumber: string,
  state: SimulatedPaymentState,
  paymentType: string,
  _isAdminUser?: boolean
): Promise<Order> {
  void _isAdminUser;
  const res = await fetch(
    `/api/orders/${encodeURIComponent(orderNumber)}/payment`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state, paymentType }),
    }
  );
  const data = await readJson<{ order: Order }>(res);
  return data.order;
}

// ---------- Store Meta & Seed ----------

export async function fetchStoreMetaAdmin(): Promise<StoreMeta | null> {
  const res = await fetch('/api/meta', { cache: 'no-store' });
  if (res.status === 404) return null;
  const data = await readJson<{ meta: StoreMeta }>(res);
  return data.meta;
}

export async function seedInitialDataOnce(): Promise<{ alreadySeeded: boolean }> {
  const res = await fetch('/api/seed', { method: 'POST' });
  return readJson<{ alreadySeeded: boolean }>(res);
}
