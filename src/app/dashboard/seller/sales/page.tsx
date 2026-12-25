import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerSales from "@/components/dashboard/seller/SellerSales";

export const metadata: Metadata = { title: "Sales" };

export default function SellerSalesPage() {
  return (
    <>
      <PageHeader
        title="Sales"
        description="Every sold item from paid orders, with the platform commission and your net earnings."
      />
      <SellerSales />
    </>
  );
}