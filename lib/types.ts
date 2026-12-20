export type ProductCategory = 'Headphone' | 'DAC' | 'Speaker';

export type PaymentStatus =
  | 'Pending'
  | 'Paid'
  | 'Failed'
  | 'Expired'
  | 'Cancelled'
  | 'Refunded';

export type OrderStatus =
  | 'New'
  | 'Processing'
  | 'Shipped'
  | 'Completed'
  | 'Cancelled';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDescription: string;
  description: string;
  longDescription?: string;
  price: number;
  stock: number;
  image_url: string;
  is_active: boolean;
  specs: ProductSpec[];
  packageContents: string[];
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  image_url: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface PaymentRecord {
  transaction_id: string;
  snap_token: string;
  payment_type: string;
  gross_amount: number;
  transaction_status: string;
  fraud_status: string;
  paid_at: string | null;
  updated_at: string;
}

export interface PaymentNotificationLog {
  id: string;
  order_number: string;
  transaction_id: string;
  transaction_status: string;
  payment_type: string;
  gross_amount: string;
  verification_status: 'verified' | 'rejected' | 'duplicate_ignored' | 'sandbox_simulated';
  received_at: string;
}

export interface OrderPrivateContact {
  order_number: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address?: string;
  total_amount: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  stock_deducted: boolean;
  items: OrderItem[];
  payment: PaymentRecord;
  created_at: string;
  updated_at: string;
}

export interface StoreMeta {
  baseOrderCount: number;
  basePaidCount: number;
  basePendingCount: number;
  baseRevenue: number;
  orderSequence: number;
  seeded: boolean;
  lastWebhookAt: string;
  updated_at: string;
}

export interface CartEntry {
  productId: string;
  quantity: number;
}

export type AccountRole = 'customer' | 'admin';

export interface DummyAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: AccountRole;
  created_at: string;
  updated_at: string;
}
