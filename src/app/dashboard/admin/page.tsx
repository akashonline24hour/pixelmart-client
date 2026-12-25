import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminOverview from "@/components/dashboard/admin/AdminOverview";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default function AdminDashboardPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="The whole marketplace at a glance, calculated from live data."
      />
      <AdminOverview />
    </>
  );
}
