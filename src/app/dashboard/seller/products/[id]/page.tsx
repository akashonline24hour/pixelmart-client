import type { Metadata } from "next";
import SellerProductDetails from "@/components/products/SellerProductDetails";

export const metadata: Metadata = { title: "Product Details" };

export default async function SellerProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SellerProductDetails key={id} id={id} />;
}
