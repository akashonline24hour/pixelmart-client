import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminOrders from "@/components/dashboard/admin/AdminOrders";

export const metadata: Metadata = { title: "Order Management" };

export default function AdminOrdersPage() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="Monitor every order. Payment status only changes through Stripe's verification."
      />
      <AdminOrders />
    </>
  );
}
