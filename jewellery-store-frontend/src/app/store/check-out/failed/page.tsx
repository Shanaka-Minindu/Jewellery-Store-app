import { OrderFailedView } from "@/components/checkout/OrderFailedView";
import React from "react";


interface FailedPageProps {
  searchParams: Promise<{ orderId?: string }>;
}

export default async function CheckoutFailedPage({ searchParams }: FailedPageProps) {
  const resolvedParams = await searchParams;

  return <OrderFailedView orderId={resolvedParams.orderId} />;
}