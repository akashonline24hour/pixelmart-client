import type { Metadata } from "next";
import CartView from "@/components/checkout/CartView";
import BuyerGuard from "@/components/layout/BuyerGuard";

export const metadata: Metadata = { title: "My Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">
        Shopping cart
      </h1>
      <BuyerGuard>
        <CartView />
      </BuyerGuard>
    </div>
  );
}
