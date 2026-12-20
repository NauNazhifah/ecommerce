'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Order } from '@/lib/types';
import {
  formatIDR,
  formatShortDateID,
  getOrderStatusTextClass,
  getPaymentBadgeClasses,
} from '@/lib/format';
import { fetchAllOrdersAdmin } from '@/lib/store';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminHeader } from './AdminHeader';
import { AdminFooter } from './AdminFooter';

function AdminOrdersInner() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  useEffect(() => {
    let active = true;
    fetchAllOrdersAdmin()
      .then((list) => {
        if (active) setOrders(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const matchQuery =
        !q ||
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q);
      const matchPayment =
        paymentFilter === 'all' || order.payment_status.toLowerCase() === paymentFilter;
      const matchOrderStatus =
        orderStatusFilter === 'all' || order.order_status.toLowerCase() === orderStatusFilter;
      return matchQuery && matchPayment && matchOrderStatus;
    });
  }, [orders, searchQuery, paymentFilter, orderStatusFilter]);

  const hasActiveFilter =
    searchQuery.trim().length > 0 || paymentFilter !== 'all' || orderStatusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setPaymentFilter('all');
    setOrderStatusFilter('all');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AdminHeader activeNav="orders" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Daftar Pesanan &amp; Transaksi
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Pantau status pembayaran dan perbarui status pemrosesan pesanan dari Firebase Firestore.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {filteredOrders.length} dari {orders.length} pesanan ditampilkan
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="w-full sm:w-80">
            <div className="flex items-center w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-4 py-1.5 focus-within:border-light-tertiary focus-within:ring-2 focus-within:ring-light-tertiary">
              <Search
                className="w-4 h-4 text-light-on-surface-variant mr-2 shrink-0"
                aria-hidden="true"
              />
              <input
                id="order-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Cari ID pesanan atau nama pembeli"
                placeholder="Cari ID pesanan atau nama pembeli..."
                className="w-full border-0 bg-transparent text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0 py-1"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              id="payment-filter"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              aria-label="Filter status pembayaran"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3.5 py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
            >
              <option value="all">Pembayaran: Semua</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              id="order-status-filter"
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              aria-label="Filter status pesanan"
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-DEFAULT px-3.5 py-2 text-body-md text-light-on-surface focus:outline-none focus:border-light-tertiary focus:ring-2 focus:ring-light-tertiary"
            >
              <option value="all">Pesanan: Semua</option>
              <option value="new">New</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <section
          aria-label="Tabel seluruh pesanan"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-6 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    ID Pesanan
                  </th>
                  <th className="px-4 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    Pembeli
                  </th>
                  <th className="px-4 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    Tanggal
                  </th>
                  <th className="px-4 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    Total
                  </th>
                  <th className="px-4 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    Pembayaran
                  </th>
                  <th className="px-4 py-2.5 text-label-md font-medium text-light-on-surface-variant whitespace-nowrap">
                    Status Pesanan
                  </th>
                  <th className="px-6 py-2.5 text-label-md font-medium text-light-on-surface-variant text-right whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-body-md text-light-on-surface-variant">
                      Memuat daftar pesanan dari Firebase Firestore...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <p className="text-body-md text-light-on-surface-variant">
                          Tidak ada pesanan yang cocok dengan filter saat ini.
                        </p>
                        {hasActiveFilter && (
                          <button
                            type="button"
                            onClick={resetFilters}
                            className="text-label-md text-light-primary hover:underline cursor-pointer"
                          >
                            Reset Filter
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-150"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums whitespace-nowrap">
                          {order.order_number}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-body-md text-light-on-surface whitespace-nowrap">
                          {order.customer_name}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {formatShortDateID(order.created_at)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatIDR(order.total_amount)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-md whitespace-nowrap ${getPaymentBadgeClasses(
                            order.payment_status
                          )}`}
                        >
                          {order.payment_status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`text-label-md whitespace-nowrap ${
                            order.payment_status === 'Pending' && order.order_status === 'New'
                              ? 'text-light-on-surface-variant'
                              : getOrderStatusTextClass(order.order_status)
                          }`}
                        >
                          {order.order_status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-label-md text-light-primary hover:underline"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <AdminFooter current="orders" />
    </div>
  );
}

export function AdminOrdersClient() {
  return (
    <AdminAuthGuard>
      <AdminOrdersInner />
    </AdminAuthGuard>
  );
}
