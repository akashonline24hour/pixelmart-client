import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerOverview from "@/components/dashboard/seller/SellerOverview";

export const metadata: Metadata = { title: "Seller Dashboard" };

export default function SellerDashboardPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Your products, sales and earnings at a glance."
      />
      <SellerOverview />
    </>
  );
}
