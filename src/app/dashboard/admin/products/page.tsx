import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminProducts from "@/components/products/AdminProducts";

export const metadata: Metadata = { title: "Product Management" };

export default function AdminProductsPage() {
  return (
    <>
      <PageHeader
        title="Product management"
        description="Review new products, then approve, reject, archive or delete them."
      />
      <AdminProducts />
    </>
  );
}
