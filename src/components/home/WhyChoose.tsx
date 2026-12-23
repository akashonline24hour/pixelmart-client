import { Download, Eye, ShieldCheck, Store } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Secure purchases",
    text: "Payments run through Stripe and are verified by our server before any file is unlocked.",
  },
  {
    icon: Download,
    title: "Instant downloads",
    text: "As soon as your payment is confirmed, your files are ready to download from your dashboard.",
  },
  {
    icon: Store,
    title: "Creator-friendly selling",
    text: "Sellers keep 90% of every sale and get simple tools to upload, price and track their products.",
  },
  {
    icon: Eye,
    title: "Transparent product information",
    text: "Every listing shows its file type, size, price, ratings and verified buyer reviews before you buy.",
  },
];

export default function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Why choose PixelMart"
        title="A marketplace built on trust"
        description="Everything you need to buy and sell digital assets with confidence."
      />

      <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <RevealItem key={title} className="h-full">
            <div className="h-full rounded-box border border-base-300 bg-base-100 p-6 transition-shadow duration-300 hover:shadow-lg">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon size={24} />
              </span>
              <h3 className="mb-2 text-lg font-bold leading-snug">{title}</h3>
              <p className="text-sm leading-relaxed text-base-content/70">
                {text}
              </p>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
