import Link from "next/link";
import UserAvatar from "@/components/layout/UserAvatar";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import type { FeaturedSeller } from "@/types/seller";

export default function FeaturedCreators({
  creators,
}: {
  creators: FeaturedSeller[];
}) {
  if (creators.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Featured creators"
        title="Meet the people behind the assets"
        description="Independent sellers with approved products on PixelMart."
      />

      <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {creators.map((creator) => (
          <RevealItem key={creator.id} className="h-full">
            <Link
              href={`/sellers/${creator.id}`}
              className="group flex h-full flex-col items-center gap-3 rounded-box border border-base-300 bg-base-100 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
            >
              <UserAvatar name={creator.name} image={creator.image} size={84} />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{creator.name}</p>
                <p className="text-sm text-base-content/60">
                  {creator.productCount}{" "}
                  {creator.productCount === 1
                    ? "published product"
                    : "published products"}
                </p>
              </div>
              {creator.bio && (
                <p className="line-clamp-2 text-xs text-base-content/70">
                  {creator.bio}
                </p>
              )}
              <span className="mt-auto text-sm font-semibold text-primary">
                View profile
              </span>
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
