export interface SellerProfile {
  id: string;
  name: string;
  image: string;
  bio: string;
  memberSince: string;
  productCount: number;
  totalSales: number;
}

export interface FeaturedSeller {
  id: string;
  name: string;
  image: string;
  bio: string;
  productCount: number;
  totalSales: number;
}

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerApplication {
  storeName: string;
  storeDescription: string;
  category: string;
  experience: string;
  portfolioUrl: string;
  phone: string;
  acceptedTerms: boolean;
  status: ApplicationStatus;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string;
  reviewNote: string;
}

// One row of the admin's list
export interface ApplicationRow {
  userId: string;
  name: string;
  email: string;
  image: string;
  role: string;
  createdAt: string;
  application: SellerApplication;
}
