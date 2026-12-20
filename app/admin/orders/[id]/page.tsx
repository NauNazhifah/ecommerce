import React from 'react';
import { AdminOrderDetailClient } from '@/components/AdminOrderDetailClient';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminOrderDetailClient orderId={decodeURIComponent(id)} />;
}
