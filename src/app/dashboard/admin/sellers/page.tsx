import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminSellerApplications from "@/components/seller/AdminSellerApplications";

export const metadata: Metadata = { title: "Seller Applications" };

export default function AdminSellersPage() {
  return (
    <>
      <PageHeader
        title="Seller applications"
        description="Review applications. Approving one turns the applicant into a seller."
      />
      <AdminSellerApplications />
    </>
  );
}
