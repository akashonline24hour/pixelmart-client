import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";

export const metadata: Metadata = { title: "Admin Profile" };

export default function AdminProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Update your name, photo, phone and bio."
      />
      <ProfileForm />
    </>
  );
}
