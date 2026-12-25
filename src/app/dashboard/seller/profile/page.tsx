import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import ProfileForm from "@/components/dashboard/ProfileForm";
import SellerPublicPreview from "@/components/dashboard/seller/SellerPublicPreview";

export const metadata: Metadata = { title: "Seller Profile" };

export default function SellerProfilePage() {
  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          title="Profile"
          description="Update your photo, bio and contact information. Buyers see your name, photo and bio."
        />
        <ProfileForm />
      </div>
      <SellerPublicPreview />
    </div>
  );
}
