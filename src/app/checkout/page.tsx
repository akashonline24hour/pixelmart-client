import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
import BuyerGuard from "@/components/layout/BuyerGuard";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const { product } = await searchParams;
  const productId = Array.isArray(product) ? product[0] : product;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">Checkout</h1>
      <BuyerGuard>
        <CheckoutView key={productId ?? "cart"} productId={productId} />
      </BuyerGuard>
    </div>
  );
}
