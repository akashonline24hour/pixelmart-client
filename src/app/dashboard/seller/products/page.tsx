import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import MyProducts from "@/components/products/MyProducts";

export const metadata: Metadata = { title: "My Products" };

export default function MyProductsPage() {
  return (
    <>
      <PageHeader
        title="My products"
        description="Manage the digital products you sell."
        action={
          <Link
            href="/dashboard/seller/products/add"
            className="btn btn-primary btn-sm"
          >
            <PlusCircle size={16} /> Add product
          </Link>
        }
      />
      <MyProducts />
    </>
  );
}
