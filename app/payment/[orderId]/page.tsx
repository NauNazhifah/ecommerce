import React from 'react';
import { PaymentStatusClient } from '@/components/PaymentStatusClient';

export default async function PaymentStatusPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <PaymentStatusClient orderId={decodeURIComponent(orderId)} />;
}
