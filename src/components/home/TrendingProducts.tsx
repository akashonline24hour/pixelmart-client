import ProductCard from "@/components/products/ProductCard";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import type { Product } from "@/types/product";

export default function TrendingProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section className="bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Trending now"
          title="What buyers are downloading"
          description="Ranked by the number of sales."
        />

        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <RevealItem key={product._id} className="relative h-full">
              <span className="absolute -left-2 -top-2 z-10 flex h-8 min-w-8 items-center justify-center rounded-full bg-primary px-2 text-xs font-extrabold text-primary-content shadow-md">
                #{index + 1}
              </span>
              <ProductCard product={product} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}