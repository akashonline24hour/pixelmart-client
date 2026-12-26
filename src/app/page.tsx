import FeaturedCreators from "@/components/home/FeaturedCreators";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import HeroSection from "@/components/home/HeroSection";
import HomeReviews from "@/components/home/HomeReviews";
import HowItWorks from "@/components/home/HowItWorks";
import RecentProducts from "@/components/home/RecentProducts";
import SellerCta from "@/components/home/SellerCta";
import TrendingProducts from "@/components/home/TrendingProducts";
import WhyChoose from "@/components/home/WhyChoose";
import AiSection from "@/components/home/AiSection";
import { publicFetch } from "@/lib/public-api";
import type { Product } from "@/types/product";
import type { Review } from "@/types/review";
import type { FeaturedSeller } from "@/types/seller";

function valueOrEmpty<T>(result: PromiseSettledResult<T[]>): T[] {
  return result.status === "fulfilled" ? result.value : [];
}

export default async function HomePage() {
  // If a request fails, that section is simply left out. The page still loads.
  const [featured, trending, recent, creators, reviews] =
    await Promise.allSettled([
      publicFetch<Product[]>("/products/featured"),
      publicFetch<Product[]>("/products/trending"),
      publicFetch<Product[]>("/products/recent"),
      publicFetch<FeaturedSeller[]>("/sellers/featured"),
      publicFetch<Review[]>("/reviews/latest"),
    ]);

  return (
    <>
      <HeroSection />
      <FeaturedProducts products={valueOrEmpty(featured)} />
      <AiSection />
      <TrendingProducts products={valueOrEmpty(trending)} />
      <FeaturedCreators creators={valueOrEmpty(creators)} />
      <WhyChoose />
      <HomeReviews reviews={valueOrEmpty(reviews)} />
      <RecentProducts products={valueOrEmpty(recent)} />
      <HowItWorks />
      <SellerCta />
    </>
  );
}
