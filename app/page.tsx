import React from 'react';
import { CatalogClient } from '@/components/CatalogClient';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  return (
    <CatalogClient
      initialQuery={typeof params.q === 'string' ? params.q : ''}
      initialCategory={typeof params.category === 'string' ? params.category : 'all'}
    />
  );
}
