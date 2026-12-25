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