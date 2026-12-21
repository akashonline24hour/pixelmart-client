import type { Metadata } from "next";
import TemporaryDashboard from "@/components/dashboard/TemporaryDashboard";

export const metadata: Metadata = { title: "Buyer Dashboard" };

export default function BuyerDashboardPage() {
  return <TemporaryDashboard title="Buyer dashboard" />;
}
