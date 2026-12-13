import { OrderSuccessView } from "@/components/checkout/OrderSuccessView";
import React from "react";


interface SuccessPageProps {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const resolvedParams = await searchParams;
  const orderId = resolvedParams.orderId || "N/A";

  return <OrderSuccessView orderId={orderId} />;
}