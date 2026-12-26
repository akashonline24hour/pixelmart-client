import type { Product } from "@/types/product";

export interface AiResult {
  reply: string;
  products: (Product & { reason: string })[];
}
