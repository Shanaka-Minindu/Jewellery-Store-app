import React, { Suspense } from 'react';
import { ProductsView } from '@/components/ProductsView';

interface Params {
  gender: string;
}

interface SearchParams {
  category?: string;
}

async function StoreContent({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ gender }, resolvedSearch] = await Promise.all([params, searchParams]);
  const parsedCategory = resolvedSearch?.category ? Number(resolvedSearch.category) : undefined;
  const categoryId =
    parsedCategory !== undefined && Number.isFinite(parsedCategory) ? parsedCategory : undefined;

  return <ProductsView forUnder={gender} initialCategoryId={categoryId} />;
}

export default function StorePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="min-h-screen bg-white pb-16">
      <Suspense fallback={<div className="py-20 text-center">Loading store...</div>}>
        <StoreContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}