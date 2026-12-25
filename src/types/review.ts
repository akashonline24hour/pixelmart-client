import type { Paged } from "@/types/product";

// A review on the home page (the latest reviews)
export interface Review {
  _id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  reviewerImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// A review as shown on a product page
export interface PublicReview {
  _id: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export type ReviewsPage = Paged<PublicReview> & {
  distribution: Record<string, number>;
};

// A review as its own author sees it
export interface MyReview {
  _id: string;
  productId: string;
  productName: string;
  rating: number;
  comment: string;
  status: "active" | "removed";
  removalReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyReviewState {
  purchased: boolean;
  review: MyReview | null;
}

// A review as a seller sees it (read only)
export interface SellerReview {
  _id: string;
  productId: string;
  productName: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
}
