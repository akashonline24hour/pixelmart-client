import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminUsers from "@/components/dashboard/admin/AdminUsers";

export const metadata: Metadata = { title: "User Management" };

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader
        title="Users"
        description="Change roles and block or unblock accounts. Blocked users lose all access."
      />
      <AdminUsers />
    </>
  );
}
