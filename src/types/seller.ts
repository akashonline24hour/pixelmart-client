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
