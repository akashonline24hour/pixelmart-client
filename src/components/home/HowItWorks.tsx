import { Download, Search, ShoppingCart, Star } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";

const STEPS = [
  {
    icon: Search,
    title: "Discover",
    text: "Search or filter by category, price, rating and file type to find the right asset.",
  },
  {
    icon: ShoppingCart,
    title: "Buy securely",
    text: "Add products to your cart and pay online. The payment is verified by our server.",
  },
  {
    icon: Download,
    title: "Download instantly",
    text: "Your purchased files appear in your dashboard, ready to download right away.",
  },
  {
    icon: Star,
    title: "Review",
    text: "Share what you think. Reviews from verified buyers help other people choose.",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-base-200/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="From search to download in four steps"
        />

        <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <RevealItem key={title} className="h-full">
              <div className="relative h-full rounded-box border border-base-300 bg-base-100 p-6">
                <span className="absolute right-5 top-4 select-none text-5xl font-extrabold text-base-300">
                  {index + 1}
                </span>
                <span className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-content">
                  <Icon size={24} />
                </span>
                <h3 className="relative mb-2 text-lg font-bold">{title}</h3>
                <p className="relative text-sm leading-relaxed text-base-content/70">
                  {text}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
