import React from 'react';
import { AdminProductFormClient } from '@/components/AdminProductFormClient';

export default async function AdminProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminProductFormClient mode="edit" productId={id} />;
}
