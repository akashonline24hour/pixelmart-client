import type { Metadata } from "next";
import BuyerOverview from "@/components/dashboard/buyer/BuyerOverview";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Buyer Dashboard" };

export default function BuyerDashboardPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Your purchases, spending and downloads at a glance."
      />
      <BuyerOverview />
    </>
  );
}
