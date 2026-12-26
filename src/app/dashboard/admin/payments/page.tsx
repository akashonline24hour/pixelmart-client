import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminPayments from "@/components/dashboard/admin/AdminPayments";

export const metadata: Metadata = { title: "Payment Management" };

export default function AdminPaymentsPage() {
  return (
    <>
      <PageHeader
        title="Payments"
        description="Transactions and the validation details returned by the payment gateway."
      />
      <AdminPayments />
    </>
  );
}
