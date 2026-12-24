export interface CartItem {
  productId: string;
  name: string;
  thumbnail: string;
  category: string;
  sellerName: string;
  fileType: string;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
}

export interface CartData {
  items: CartItem[];
  count: number;
  subtotal: number;
  discount: number;
  total: number;
}
