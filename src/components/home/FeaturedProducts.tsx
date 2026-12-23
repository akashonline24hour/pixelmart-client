import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import type { Product } from "@/types/product";

export default function FeaturedProducts({
  products,
}: {
  products: Product[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Featured products"
        title="Hand-picked for your next project"
        description="Top-rated and popular assets from our approved creators."
        action={
          <Link href="/explore" className="btn btn-outline btn-sm">
            View all products <ArrowRight size={16} />
          </Link>
        }
      />

      {products.length === 0 ? (
        <p className="rounded-box border border-base-300 bg-base-200 p-8 text-center text-base-content/70">
          Approved products will appear here soon.
        </p>
      ) : (
        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <RevealItem key={product._id} className="h-full">
              <ProductCard product={product} />
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </section>
  );
}
