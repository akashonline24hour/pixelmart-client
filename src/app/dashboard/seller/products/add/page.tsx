import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductForm from "@/components/products/ProductForm";

export const metadata: Metadata = { title: "Add Product" };

export default function AddProductPage() {
  return (
    <>
      <PageHeader
        title="Add product"
        description="Submit a new digital product. It goes live after an admin approves it."
      />
      <ProductForm />
    </>
  );
}
