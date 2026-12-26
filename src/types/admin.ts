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

export interface AdminPayment {
  _id: string;
  orderId: string;
  orderNumber: string;
  transactionId: string | null;
  gateway: string;
  amount: number;
  currency: string;
  status: "paid" | "failed";
  buyerName: string;
  buyerEmail: string;
  validatedAt: string;
  createdAt: string;
  validation: {
    sessionStatus: string;
    paymentStatus: string;
    amountTotal: number;
    livemode: boolean;
    methods: string[];
  };
}

export interface AdminReview {
  _id: string;
  productId: string;
  productName: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  status: "active" | "removed";
  removalReason?: string;
  removedBy?: string;
  createdAt: string;
  updatedAt: string;
}
