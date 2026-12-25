export interface MonthPoint {
  key: string;
  month: string;
  spent: number;
  orders: number;
}

export interface BuyerOverviewData {
  stats: {
    totalPurchases: number;
    totalSpent: number;
    downloadableProducts: number;
    totalReviews: number;
  };
  recentPurchases: {
    _id: string;
    orderNumber: string;
    paidAt: string;
    total: number;
    itemCount: number;
    firstItem: string;
  }[];
  recentDownloads: {
    productId: string;
    name: string;
    thumbnail: string;
    fileType: string;
    lastDownloadedAt: string;
  }[];
  monthlySpending: MonthPoint[];
}

export interface SellerOverviewData {
  stats: {
    totalProducts: number;
    approved: number;
    pending: number;
    rejected: number;
    archived: number;
    totalSales: number;
    grossSales: number;
    estimatedEarnings: number;
    averageRating: number;
    reviewCount: number;
  };
  monthly: { key: string; month: string; sales: number; earnings: number }[];
  bestSellers: {
    productId: string;
    name: string;
    thumbnail: string;
    sales: number;
    earnings: number;
  }[];
}

export interface SaleRow {
  orderId: string;
  orderNumber: string;
  paidAt: string;
  productId: string;
  productName: string;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
}

export interface EarningsMonth {
  key: string;
  month: string;
  sales: number;
  gross: number;
  commission: number;
  net: number;
}

export interface EarningsData {
  totals: { sales: number; gross: number; commission: number; net: number };
  history: EarningsMonth[];
}

export interface AdminOverviewData {
  stats: {
    totalUsers: number;
    sellers: number;
    buyers: number;
    admins: number;
    totalProducts: number;
    pendingProducts: number;
    pendingSellerApplications: number;
    totalOrders: number;
    paidOrders: number;
    grossRevenue: number;
    platformEarnings: number;
  };
  monthly: { key: string; month: string; orders: number; revenue: number }[];
  registrations: { key: string; month: string; users: number }[];
  categories: { category: string; count: number }[];
}
