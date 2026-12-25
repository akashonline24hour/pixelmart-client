import type { Metadata } from "next";
import BuyerReviews from "@/components/dashboard/buyer/BuyerReviews";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "My Reviews" };

export default function BuyerReviewsPage() {
  return (
    <>
      <PageHeader
        title="My reviews"
        description="Review what you bought, and edit or delete your reviews."
      />
      <BuyerReviews />
    </>
  );
}
