import type { Metadata } from "next";
import TemporaryDashboard from "@/components/dashboard/TemporaryDashboard";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default function AdminDashboardPage() {
  return <TemporaryDashboard title="Admin dashboard" />;
}