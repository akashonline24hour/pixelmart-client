export type OrderStatus = "pending" | "completed" | "cancelled" | "failed";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

// What the server says about a payment when the buyer comes back from Stripe
export type ConfirmStatus = "paid" | "pending" | "failed" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  thumbnail: string;
  category: string;
  fileType: string;
  fileSize: number;
  sellerId: string;
  sellerName: string;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  commission: number;
  sellerEarning: number;
  downloadCount?: number;
  lastDownloadedAt?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

export interface PaymentInfo {
  transactionId: string | null;
  gateway: string;
  amount: number;
  currency: string;
  status: string;
  validatedAt: string;
}
