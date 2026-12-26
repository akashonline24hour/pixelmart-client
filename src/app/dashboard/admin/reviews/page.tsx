import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminReviews from "@/components/dashboard/admin/AdminReviews";

export const metadata: Metadata = { title: "Review Management" };

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="Remove reviews that break the rules. A moderation reason is required."
      />
      <AdminReviews />
    </>
  );
}
