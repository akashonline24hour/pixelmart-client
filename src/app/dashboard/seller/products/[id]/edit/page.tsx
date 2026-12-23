import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import EditProduct from "@/components/products/EditProduct";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <PageHeader
        title="Edit product"
        description="Update your product's details."
      />
      <EditProduct key={id} id={id} />
    </>
  );
}
