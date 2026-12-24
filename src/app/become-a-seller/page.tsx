import type { Metadata } from "next";
import BecomeSeller from "@/components/seller/BecomeSeller";

export const metadata: Metadata = { title: "Become a Seller" };

export default function BecomeSellerPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">
        Become a seller
      </h1>
      <BecomeSeller />
    </div>
  );
}
