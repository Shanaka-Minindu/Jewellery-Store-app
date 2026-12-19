"use client";

import React from "react";
import { useRouter } from "next/navigation";
import AllProduct from "@/components/ui/AllProduct";

export function AllProductAdminClient() {
  const router = useRouter();

  function selectedItem(productId: number) {
    console.log(productId);
    router.push(`/admin/products/${productId}`);
  }

  return (
    <div>
      <AllProduct seletedProductId={selectedItem} />
    </div>
  );
}