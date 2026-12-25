import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerReviews from "@/components/dashboard/seller/SellerReviews";

export const metadata: Metadata = { title: "Reviews" };

export default function SellerReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="What buyers say about your products. You cannot edit or delete reviews."
      />
      <SellerReviews />
    </>
  );
}