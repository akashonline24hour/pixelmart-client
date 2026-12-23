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
