import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerEarnings from "@/components/dashboard/seller/SellerEarnings";

export const metadata: Metadata = { title: "Earnings" };

export default function SellerEarningsPage() {
  return (
    <>
      <PageHeader
        title="Earnings"
        description="Gross sales, the 10% platform commission and your 90% net earnings."
      />
      <SellerEarnings />
    </>
  );
}
