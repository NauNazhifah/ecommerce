import type {
  AccountRole,
  Order,
  OrderPrivateContact,
  PaymentNotificationLog,
  Product,
  StoreMeta,
} from '@/lib/types';
import { hashPassword } from './password';

export const SEED_IMAGES = {
  headphoneM1:
    'https://lh3.googleusercontent.com/aida/ALJJyrBIxEEmMd_wWzpKOZir81zvIIMZebEtZJ9EiMVFZJmU6xX9WWsr4iZYYvPe0-QPHvIbyqvrxzNx1N3cn6EpgXJAvHOJKgB1NJOAQ34yG-hiyzeuavCW2HdXaanPfvTNAPUlxJsaRwu43w249RPb-aAH5LDT7EF6bbQfoImIW9ToK_80TnLb_44geAWbeeahzfTvsjCEVnVekeoNbQ7ALn-nA9nXOGakm2eVKCmg9fmU731SO-VJ9Y9-sSI1',
  dac01:
    'https://lh3.googleusercontent.com/aida/ALJJyrC_ZTtMYGxrFyLWFofPg6Rqh-0MKgX8VzAXduUGWBxN0qhD-iHx_vWsKtufS6OF3SO--cV-RTxm65z_lMzq5P7U2oFem-faImD7BjNJb1AQD3yPpWnHugYkvE4xnLw8vmSNkQYhsL0VFshqHW_FwvVXso-KeQpqYikuVC6GZri3xORY5SbkinBVF-jPdBh3dD1kKpcb0AvA2WZsWpsSF_1rGdfKKAa0sgeU_0lSwyPt_umq7c5z',
  speakerS2:
    'https://lh3.googleusercontent.com/aida/ALJJyrAdHb5VQHgSvLAOo_PJlPww1c1v4wtYIt-QYHXm6qZK3CQ_rZMsfgSDCq8ST2BsXa7W0Ej0wpmoP-SwTLxN4mtTC8iW10XVMQ6VYUTVr_fcxLblyotb05w9Mp0tvrfdPcllYd4wWWgpO3g7x1ChdW-7CJu7Dh__m5NzRXomfhLv6GkCo1PtVO3rWmV39MKXCLdS-p_ACW9E0Vwjycdjg8N8Wm6M_id3_cTJdGrlII8xPrtqCjhuOCoOJQ',
  iemE3:
    'https://lh3.googleusercontent.com/aida/ALJJyrDW10CzK0KbG4ZwBDQ-1Ga9jku14M-5i71VkAPSmscIKVZ8kW3G37b0s7tpAWz1bQw3a9lNdi5OhnDAp-wIOAmYRKu_uh9_u6qr8az-Ewqqs3OZiCi_4UieUlqEaAHXmmrBxbmweDQQ0W_zHowqufnKqMZKme0NJIPTeImdlLq4Oyt29afrH7E2rY3hjScEMg133tbF4GQk5cAF4vFdsHr0fObDTtRxF-Qa3u0Uv3HqeFdJ6IQ',
  desktopAmp:
    'https://lh3.googleusercontent.com/aida/ALJJyrCwsXqJWNqtEIQIJ9-W0J5j-HmHkjxg-jh8gmeoMcbaDJzJRsc0wVY232F6_F2ZPGc4KimymaIFb5TV2Lqs3NG2rMaDxoWSDI6Imsi_SkmjL2PhfbukV5iNsFBPJCWTYezOYf9AjUmK8LZEdpqypOBGucABNN74EaRvFK2OVZEQAAqSH-AE-S4jIq0kBb_Oy6gXvPLUibrlmTZYnIhgik914_M4udu11ZJfG4GJTV3q5YDDnWo5mbTFg',
  cableOfc:
    'https://lh3.googleusercontent.com/aida/ALJJyrBYPs18w7GjndDoeHcqQG9ESfw5Pp0MbO7gvAxNIDUPNjbNIcwOAO7SPrOjCEhQRRxhq9KOQpRazEXA8gxPBgUuulO0NU8U1VjSAcUzR55xxzabOBzlDqFAAQMN4huIzIQRjUyt0m-ctBKdSs_7_BFpVTLXslFp46TJKynAVpOVSgC3KH4fFjwM65Ds1Z7LB36JHQjr-l8RskPEYLDHlqkfcfRrP1vWKaFRWcYv_tsASxwhynbRli0',
};

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  phone: string;
  role: AccountRole;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_SEED_PASSWORD = 'password123';

export function buildSeedAccounts(): StoredAccount[] {
  const hash = hashPassword(DEFAULT_SEED_PASSWORD);
  return [
    {
      id: 'acc-admin-01',
      name: 'Admin LunaAudio',
      email: 'admin@lunaaudio.id',
      password_hash: hash,
      phone: '0812-1000-0001',
      role: 'admin',
      created_at: '2026-01-10T08:00:00.000Z',
      updated_at: '2026-01-10T08:00:00.000Z',
    },
    {
      id: 'acc-user-01',
      name: 'Budi Santoso',
      email: 'budi@lunaaudio.id',
      password_hash: hash,
      phone: '0813-2244-5566',
      role: 'customer',
      created_at: '2026-03-14T10:30:00.000Z',
      updated_at: '2026-03-14T10:30:00.000Z',
    },
    {
      id: 'acc-user-02',
      name: 'Sari Wulandari',
      email: 'sari@lunaaudio.id',
      password_hash: hash,
      phone: '0857-8899-1122',
      role: 'customer',
      created_at: '2026-06-21T14:15:00.000Z',
      updated_at: '2026-06-21T14:15:00.000Z',
    },
    {
      id: 'acc-user-03',
      name: 'Dimas Pratama',
      email: 'dimas@lunaaudio.id',
      password_hash: hash,
      phone: '0821-7766-3344',
      role: 'customer',
      created_at: '2026-09-02T09:45:00.000Z',
      updated_at: '2026-09-02T09:45:00.000Z',
    },
  ];
}

export function buildSeedProducts(): Product[] {
  const now = new Date().toISOString();
  const base: Omit<Product, 'created_at' | 'updated_at'>[] = [
    {
      id: 'm1',
      sku: 'LNA-HP-M1',
      name: 'SinarMonitor M1 Studio',
      category: 'Headphone',
      categoryLabel: 'Headphone',
      shortDescription:
        'Headphone open-back driver planar 50mm dengan bantalan velour dan respons frekuensi datar.',
      description:
        'SinarMonitor M1 Studio adalah headphone referensi berdesain open-back dengan driver planar magnetik 50mm. Dirancang untuk menghadirkan separasi instrumen yang presisi dan respons frekuensi datar, sangat ideal untuk pekerjaan mixing, mastering, maupun sesi mendengarkan kritis di meja kerja.',
      longDescription:
        'Rangka yoke terbuat dari aluminium anodized yang kokoh dengan bantalan telinga velour berpori agar tetap nyaman digunakan berjam-jam.',
      price: 1850000,
      stock: 14,
      image_url: SEED_IMAGES.headphoneM1,
      is_active: true,
      specs: [
        { label: 'Driver', value: 'Planar 50mm' },
        { label: 'Impedansi', value: '32 Ohm' },
        { label: 'Bobot', value: '340 gram' },
      ],
      packageContents: [
        'Kabel braided 2 meter (3.5mm + adapter 6.35mm)',
        'Kotak penyimpanan keras (hardcase) & garansi resmi 2 tahun',
      ],
    },
    {
      id: 'dac01',
      sku: 'LNA-DAC-01',
      name: 'DAC-01 Portable Amp',
      category: 'DAC',
      categoryLabel: 'DAC & Amp',
      shortDescription:
        'Konverter USB-C 32-bit/384kHz dengan sasis aluminium CNC dan output seimbang 4.4mm.',
      description:
        'DAC-01 Portable Amp memadukan chip konverter dual-DAC beresolusi tinggi 32-bit/384kHz dengan penguat headphone berderau sangat rendah. Sasis aluminium CNC ringan dirancang untuk menemani perangkat mobile maupun laptop studio Anda.',
      longDescription:
        'Dilengkapi kenop volume presisi 60-step, indikator sample rate minimal, serta output ganda 3.5mm single-ended dan 4.4mm balanced.',
      price: 945000,
      stock: 2,
      image_url: SEED_IMAGES.dac01,
      is_active: true,
      specs: [
        { label: 'Resolusi', value: '32-bit/384kHz' },
        { label: 'Output', value: '3.5mm / 4.4mm' },
        { label: 'Bobot', value: '92 gram' },
      ],
      packageContents: [
        'Kabel USB-C ke USB-C OTG & adapter USB-A',
        'Kantong beludru pelindung & garansi resmi 1 tahun',
      ],
    },
    {
      id: 's2',
      sku: 'LNA-SPK-S2',
      name: 'SinarDesk S2 Bookshelf',
      category: 'Speaker',
      categoryLabel: 'Speaker Meja',
      shortDescription:
        'Speaker monitor aktif kabinet kayu walnut 60W RMS dengan input USB-C dan RCA.',
      description:
        'SinarDesk S2 Bookshelf adalah pasangan speaker monitor meja aktif dalam kabinet kayu walnut padat berdaya 60W RMS. Menghasilkan panggung suara stereo yang natural dan kontrol bass rapat untuk studio rumahan maupun meja kerja.',
      longDescription:
        'Tweeter silk-dome 1 inci dipadukan woofer komposit 4 inci dengan port refleks belakang untuk respons frekuensi halus dari 52Hz hingga 20kHz.',
      price: 2450000,
      stock: 7,
      image_url: SEED_IMAGES.speakerS2,
      is_active: true,
      specs: [
        { label: 'Daya', value: '60W RMS' },
        { label: 'Input', value: 'USB-C & RCA' },
        { label: 'Kabinet', value: 'Kayu Walnut' },
      ],
      packageContents: [
        'Sepasang speaker aktif (L/R) & kabel penghubung 2.5m',
        'Kabel daya, kabel RCA, dan busa isolasi akustik',
      ],
    },
    {
      id: 'e3',
      sku: 'LNA-IEM-E3',
      name: 'KalaIn-Ear E3 Monitor',
      category: 'Headphone',
      categoryLabel: 'In-Ear Monitor',
      shortDescription:
        'IEM dual-driver hibrid cangkang resin ergonomis dengan konektor 2-pin lepas-pasang.',
      description:
        'KalaIn-Ear E3 Monitor menggabungkan driver dinamis 10mm dan balanced armature khusus vokal di dalam cangkang resin medis cetak presisi. Isolasi pasif hingga -26dB menjaga detail audio tetap fokus saat bekerja maupun bepergian.',
      longDescription:
        'Konektor 2-pin 0.78mm standar memudahkan penggantian atau peningkatan kabel sesuai preferensi mendengarkan Anda.',
      price: 620000,
      stock: 21,
      image_url: SEED_IMAGES.iemE3,
      is_active: true,
      specs: [
        { label: 'Driver', value: 'Hibrid 1DD+1BA' },
        { label: 'Konektor', value: '2-Pin 0.78mm' },
        { label: 'Isolasi', value: '-26 dB Pasif' },
      ],
      packageContents: [
        'Kabel braided SPC 1.2m dengan jack 3.5mm',
        '6 pasang eartips silikon & hardcase saku',
      ],
    },
    {
      id: 'aura',
      sku: 'LNA-AMP-A1',
      name: 'AuraClass-A Desktop Amp',
      category: 'DAC',
      categoryLabel: 'Desktop Amp',
      shortDescription:
        'Amplifier diskrit Class-A berdaya tinggi untuk headphone impedansi 300 Ohm.',
      description:
        'AuraClass-A Desktop Amp adalah penguat headphone meja dengan topologi diskrit murni Class-A yang mampu mendorong headphone planar maupun impedansi tinggi hingga 300 Ohm dengan kontrol penuh dan karakter suara hangat natural.',
      longDescription:
        'Dilengkapi transformator toroidal terlindung, dua tingkat gain switch, serta output preamp RCA untuk langsung terhubung ke speaker aktif.',
      price: 3290000,
      stock: 0,
      image_url: SEED_IMAGES.desktopAmp,
      is_active: false,
      specs: [
        { label: 'Topologi', value: 'Class-A Diskrit' },
        { label: 'Daya Output', value: '2.4W @ 32Ω' },
        { label: 'Impedansi', value: '16–600 Ohm' },
      ],
      packageContents: [
        'Unit AuraClass-A & kabel daya IEC terstandar',
        'Buku panduan kalibrasi & garansi resmi 2 tahun',
      ],
    },
    {
      id: 'ofc44',
      sku: 'LNA-CBL-44',
      name: 'OFC-44 Kabel Braided',
      category: 'Speaker',
      categoryLabel: 'Kabel Audio',
      shortDescription:
        'Kabel tembaga bebas oksigen 8-core dengan konektor 4.4mm berlapis emas 24K.',
      description:
        'OFC-44 adalah kabel upgrade audio anyaman tangan 8-core dari tembaga bebas oksigen kemurnian tinggi (6N OCC) untuk mengurangi resistansi sinyal dan noise interferensi pada jalur audio seimbang Anda.',
      longDescription:
        'Selubung PVC transparan lentur meminimalkan efek mikrofonik saat digunakan bergerak, lengkap dengan splitter aluminium CNC.',
      price: 385000,
      stock: 18,
      image_url: SEED_IMAGES.cableOfc,
      is_active: true,
      specs: [
        { label: 'Konduktor', value: '8-Core 6N OFC' },
        { label: 'Panjang', value: '1.5 meter' },
        { label: 'Konektor', value: '4.4mm Emas 24K' },
      ],
      packageContents: [
        'Kabel braided OFC-44 sepanjang 1.5 meter',
        'Pengikat kabel kulit & pouch penyimpanan',
      ],
    },
  ];
  return base.map((item) => ({ ...item, created_at: now, updated_at: now }));
}

export interface StoredOrderBundle {
  order: Order;
  contact: OrderPrivateContact;
}

export function buildSeedOrders(): Order[] {
  const now = new Date().toISOString();
  const entries: {
    order: Omit<Order, 'created_at' | 'updated_at'>;
    contact: Omit<OrderPrivateContact, 'created_at' | 'updated_at'>;
  }[] = [
    {
      order: {
        id: 'ORD-20261220-0482',
        order_number: 'ORD-20261220-0482',
        customer_name: 'Raka Pratama',
        total_amount: 2795000,
        payment_status: 'Paid',
        order_status: 'New',
        stock_deducted: true,
        items: [
          {
            id: 'oi-0482-1',
            order_id: 'ORD-20261220-0482',
            product_id: 'm1',
            product_name: 'SinarMonitor M1 Studio',
            image_url: SEED_IMAGES.headphoneM1,
            price: 1850000,
            quantity: 1,
            subtotal: 1850000,
          },
          {
            id: 'oi-0482-2',
            order_id: 'ORD-20261220-0482',
            product_id: 'dac01',
            product_name: 'DAC-01 Portable Amp',
            image_url: SEED_IMAGES.dac01,
            price: 945000,
            quantity: 1,
            subtotal: 945000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9824103',
          snap_token: 'snap-tok-98241a7f',
          payment_type: 'QRIS (GoPay)',
          gross_amount: 2795000,
          transaction_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-19T22:56:00.000Z',
          updated_at: '2026-12-19T22:56:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261220-0482',
        customer_email: 'raka.pratama@email.id',
        customer_phone: '0812-3456-7890',
        shipping_address:
          'Jl. Kemang Timur Raya No. 42, Bangka, Mampang Prapatan, Jakarta Selatan 12730',
      },
    },
    {
      order: {
        id: 'ORD-20261220-0481',
        order_number: 'ORD-20261220-0481',
        customer_name: 'Nadia Kusuma',
        total_amount: 2450000,
        payment_status: 'Pending',
        order_status: 'New',
        stock_deducted: false,
        items: [
          {
            id: 'oi-0481-1',
            order_id: 'ORD-20261220-0481',
            product_id: 's2',
            product_name: 'SinarDesk S2 Bookshelf',
            image_url: SEED_IMAGES.speakerS2,
            price: 2450000,
            quantity: 1,
            subtotal: 2450000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9823980',
          snap_token: 'snap-tok-88120c3b',
          payment_type: 'BCA Virtual Account',
          gross_amount: 2450000,
          transaction_status: 'pending',
          fraud_status: 'accept',
          paid_at: null,
          updated_at: '2026-12-19T21:20:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261220-0481',
        customer_email: 'nadia.kusuma@email.id',
        customer_phone: '0813-9821-4420',
        shipping_address:
          'Jl. Riau No. 118, Citarum, Bandung Wetan, Kota Bandung 40115',
      },
    },
    {
      order: {
        id: 'ORD-20261219-0479',
        order_number: 'ORD-20261219-0479',
        customer_name: 'Dimas Wijaya',
        total_amount: 1850000,
        payment_status: 'Paid',
        order_status: 'Processing',
        stock_deducted: true,
        items: [
          {
            id: 'oi-0479-1',
            order_id: 'ORD-20261219-0479',
            product_id: 'm1',
            product_name: 'SinarMonitor M1 Studio',
            image_url: SEED_IMAGES.headphoneM1,
            price: 1850000,
            quantity: 1,
            subtotal: 1850000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9823411',
          snap_token: 'snap-tok-77409f1d',
          payment_type: 'Mandiri Bill Payment',
          gross_amount: 1850000,
          transaction_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-19T10:15:00.000Z',
          updated_at: '2026-12-19T10:15:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261219-0479',
        customer_email: 'dimas.wijaya@email.id',
        customer_phone: '0856-2210-3344',
        shipping_address:
          'Jl. Dharmawangsa IV No. 9, Kebayoran Baru, Jakarta Selatan 12160',
      },
    },
    {
      order: {
        id: 'ORD-20261219-0476',
        order_number: 'ORD-20261219-0476',
        customer_name: 'Siti Rahmawati',
        total_amount: 1005000,
        payment_status: 'Paid',
        order_status: 'Shipped',
        stock_deducted: true,
        items: [
          {
            id: 'oi-0476-1',
            order_id: 'ORD-20261219-0476',
            product_id: 'e3',
            product_name: 'KalaIn-Ear E3 Monitor',
            image_url: SEED_IMAGES.iemE3,
            price: 620000,
            quantity: 1,
            subtotal: 620000,
          },
          {
            id: 'oi-0476-2',
            order_id: 'ORD-20261219-0476',
            product_id: 'ofc44',
            product_name: 'OFC-44 Kabel Braided',
            image_url: SEED_IMAGES.cableOfc,
            price: 385000,
            quantity: 1,
            subtotal: 385000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9822905',
          snap_token: 'snap-tok-66201a8e',
          payment_type: 'GoPay',
          gross_amount: 1005000,
          transaction_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-19T03:45:00.000Z',
          updated_at: '2026-12-19T03:45:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261219-0476',
        customer_email: 'siti.rahmawati@email.id',
        customer_phone: '0811-7700-1920',
        shipping_address:
          'Jl. Kaliurang KM 7 No. 23, Condongcatur, Sleman, Yogyakarta 55283',
      },
    },
    {
      order: {
        id: 'ORD-20261218-0472',
        order_number: 'ORD-20261218-0472',
        customer_name: 'Budi Santoso',
        total_amount: 945000,
        payment_status: 'Expired',
        order_status: 'Cancelled',
        stock_deducted: false,
        items: [
          {
            id: 'oi-0472-1',
            order_id: 'ORD-20261218-0472',
            product_id: 'dac01',
            product_name: 'DAC-01 Portable Amp',
            image_url: SEED_IMAGES.dac01,
            price: 945000,
            quantity: 1,
            subtotal: 945000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9821802',
          snap_token: 'snap-tok-55012e9a',
          payment_type: 'BNI Virtual Account',
          gross_amount: 945000,
          transaction_status: 'expire',
          fraud_status: 'accept',
          paid_at: null,
          updated_at: '2026-12-18T14:10:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261218-0472',
        customer_email: 'budi.santoso@email.id',
        customer_phone: '0821-8890-1123',
        shipping_address:
          'Jl. Basuki Rahmat No. 55, Embong Kaliasin, Surabaya 60271',
      },
    },
    {
      order: {
        id: 'ORD-20261217-0468',
        order_number: 'ORD-20261217-0468',
        customer_name: 'Andi Permata',
        total_amount: 3290000,
        payment_status: 'Paid',
        order_status: 'Completed',
        stock_deducted: true,
        items: [
          {
            id: 'oi-0468-1',
            order_id: 'ORD-20261217-0468',
            product_id: 'aura',
            product_name: 'AuraClass-A Desktop Amp',
            image_url: SEED_IMAGES.desktopAmp,
            price: 3290000,
            quantity: 1,
            subtotal: 3290000,
          },
        ],
        payment: {
          transaction_id: 'TRX-MID-9820118',
          snap_token: 'snap-tok-44890d2c',
          payment_type: 'Kartu Kredit (Visa)',
          gross_amount: 3290000,
          transaction_status: 'settlement',
          fraud_status: 'accept',
          paid_at: '2026-12-17T08:30:00.000Z',
          updated_at: '2026-12-17T08:30:00.000Z',
        },
      },
      contact: {
        order_number: 'ORD-20261217-0468',
        customer_email: 'andi.permata@email.id',
        customer_phone: '0817-5543-9081',
        shipping_address:
          'Jl. Sunset Road No. 88, Seminyak, Kuta, Badung, Bali 80361',
      },
    },
  ];

  return entries.map((e) => ({
    ...e.order,
    customer_email: e.contact.customer_email,
    customer_phone: e.contact.customer_phone,
    shipping_address: e.contact.shipping_address,
    created_at: e.order.payment.updated_at || now,
    updated_at: e.order.payment.updated_at || now,
  }));
}

export function buildSeedNotifications(): PaymentNotificationLog[] {
  return [
    {
      id: 'notif-seed-0482',
      order_number: 'ORD-20261220-0482',
      transaction_id: 'TRX-MID-9824103',
      transaction_status: 'settlement',
      payment_type: 'QRIS (GoPay)',
      gross_amount: '2795000.00',
      verification_status: 'verified',
      received_at: '2026-12-19T22:56:00.000Z',
    },
  ];
}

export function buildSeedMeta(orders: Order[]): StoreMeta {
  const now = new Date().toISOString();
  const paidOrders = orders.filter((o) => o.payment_status === 'Paid');
  const pendingOrders = orders.filter((o) => o.payment_status === 'Pending');
  const paidRevenueSeed = paidOrders.reduce((acc, o) => acc + o.total_amount, 0);

  return {
    baseOrderCount: Math.max(0, 148 - orders.length),
    basePaidCount: Math.max(0, 124 - paidOrders.length),
    basePendingCount: Math.max(0, 11 - pendingOrders.length),
    baseRevenue: Math.max(0, 184650000 - paidRevenueSeed),
    orderSequence: 482,
    seeded: true,
    lastWebhookAt: now,
    updated_at: now,
  };
}
