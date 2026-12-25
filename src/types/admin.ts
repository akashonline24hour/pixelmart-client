import type { Role } from "@/lib/constants";
import type { SellerApplication } from "@/types/seller";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  status: "active" | "blocked";
  createdAt: string;
  applicationStatus: string | null;
}

export interface UserDetails {
  user: AdminUserRow & {
    phone: string;
    bio: string;
    application: SellerApplication | null;
  };
  stats: {
    orders: number;
    spent: number;
    products: number;
    sales: number;
    earnings: number;
  };
}
