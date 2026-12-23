export type ProductStatus = "pending" | "approved" | "rejected" | "archived";

export interface Product {
  _id: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  price: number;
  finalPrice?: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  fileName: string;
  sellerId: string;
  sellerName: string;
  sellerImage: string;
  status: ProductStatus;
  rejectionReason: string;
  ratingAverage: number;
  ratingCount: number;
  totalSales: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

// Every paged list from the server has this shape
export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
