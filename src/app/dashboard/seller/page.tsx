import type { Metadata } from "next";
import TemporaryDashboard from "@/components/dashboard/TemporaryDashboard";

export const metadata: Metadata = { title: "Seller Dashboard" };

export default function SellerDashboardPage() {
  return <TemporaryDashboard title="Seller dashboard" />;
}
