// src/app/admin/products/[productId]/page.tsx
import ProductViewContent from '@/components/ProductViewContent';
import React, { Suspense } from 'react';


interface Params {
  productId: string;
}

const FullProductView = ({ params }: { params: Promise<Params> }) => {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading product details...</div>}>
      {/* Pass the promise directly without 'await' */}
      <ProductViewContent params={params} />
    </Suspense>
  );
};

export default FullProductView;