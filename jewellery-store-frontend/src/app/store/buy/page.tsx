import { BuyNowCheckout } from "@/components/checkout/BuyNowCheckout";
import React, { Suspense } from "react";


export default function BuyNowPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-gray-500">Loading...</div>}>
      <BuyNowCheckout />
    </Suspense>
  );
}