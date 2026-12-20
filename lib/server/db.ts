import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import type {
  DummyAccount,
  Order,
  PaymentNotificationLog,
  Product,
  ProductCategory,
  StoreMeta,
} from '@/lib/types';
import {
  SEED_IMAGES,
  buildSeedAccounts,
  buildSeedMeta,
  buildSeedNotifications,
  buildSeedOrders,
  buildSeedProducts,
  type StoredAccount,
} from './seedData';

export interface DatabaseSchema {
  accounts: StoredAccount[];
  products: Product[];
  orders: Order[];
  notifications: PaymentNotificationLog[];
  meta: StoreMeta;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'lunaaudio-db.json');

function createInitialDatabase(): DatabaseSchema {
  const orders = buildSeedOrders();
  return {
    accounts: buildSeedAccounts(),
    products: buildSeedProducts(),
    orders,
    notifications: buildSeedNotifications(),
    meta: buildSeedMeta(orders),
  };
}

export function readDb(): DatabaseSchema {
  try {
    if (!existsSync(DB_FILE)) {
      const initial = createInitialDatabase();
      writeDb(initial);
      return initial;
    }
    const raw = readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    if (
      !parsed ||
      !Array.isArray(parsed.accounts) ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.notifications) ||
      !parsed.meta
    ) {
      const initial = createInitialDatabase();
      writeDb(initial);
      return initial;
    }
    return parsed as DatabaseSchema;
  } catch {
    const initial = createInitialDatabase();
    writeDb(initial);
    return initial;
  }
}

export function writeDb(db: DatabaseSchema): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function sanitizeAccount(account: StoredAccount): DummyAccount {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    phone: account.phone,
    role: account.role,
    created_at: account.created_at,
    updated_at: account.updated_at,
  };
}

export function stripPrivateOrderFields(order: Order): Order {
  const { customer_email: _e, customer_phone: _p, shipping_address: _a, ...rest } = order;
  void _e;
  void _p;
  void _a;
  return rest;
}

export function categoryToLabel(category: ProductCategory): string {
  switch (category) {
    case 'DAC':
      return 'DAC & Amp';
    case 'Speaker':
      return 'Speaker & Kabel';
    case 'Headphone':
    default:
      return 'Headphone';
  }
}

export function defaultImageForCategory(category: ProductCategory): string {
  switch (category) {
    case 'DAC':
      return SEED_IMAGES.dac01;
    case 'Speaker':
      return SEED_IMAGES.speakerS2;
    case 'Headphone':
    default:
      return SEED_IMAGES.headphoneM1;
  }
}

export function slugifyProductId(raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${slug || 'produk'}-${suffix}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString(36).slice(-3).toUpperCase();
  return `ORD-${y}${m}${d}-${rand}${tail}`;
}
