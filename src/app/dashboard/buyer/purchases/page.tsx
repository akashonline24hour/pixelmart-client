import type { Metadata } from "next";
import BuyerPurchases from "@/components/dashboard/buyer/BuyerPurchases";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "My Purchases" };

export default function BuyerPurchasesPage() {
  return (
    <>
      <PageHeader
        title="My purchases"
        description="Your orders, their payment status and your downloads."
      />
      <BuyerPurchases />
    </>
  );
}
