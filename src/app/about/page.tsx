import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Eye,
  HeartHandshake,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/home/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { SITE_NAME } from "@/lib/constants";

export const metadata: Metadata = { title: "About Us" };

const GLANCE = [
  { value: "90%", label: "of every sale goes to the creator" },
  { value: "100%", label: "of products are reviewed before they go live" },
  { value: "Private", label: "file storage with short-lived download links" },
];

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Quality first",
    text: "Every product is reviewed by our team before buyers can see it.",
  },
  {
    icon: HeartHandshake,
    title: "Fair to creators",
    text: "Sellers keep 90% of each sale, with clear sales and earnings reports.",
  },
  {
    icon: Lock,
    title: "Secure by design",
    text: "Payments are verified on our server and files stay in private storage.",
  },
  {
    icon: Eye,
    title: "Open about details",
    text: "File type, size, price and verified reviews are shown before you buy.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-neutral text-neutral-content">
        <div className="pointer-events-none absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-accent">
            About {SITE_NAME}
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            A home for independent creators and the people who use their work
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-neutral-content/75">
            {SITE_NAME} is a marketplace for website templates, UI kits, source
            code, graphics, illustrations, e-books and presentation templates.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="space-y-4">
            <p className="text-sm font-bold uppercase tracking-widest text-secondary">
              Our mission
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Make good digital work easy to find, buy and sell
            </h2>
            <p className="leading-relaxed text-base-content/75">
              Great design and code are often scattered across personal sites and
              social feeds. We bring them together in one place, so buyers can
              compare products with clear information and creators can reach
              people without building a store of their own.
            </p>
            <p className="leading-relaxed text-base-content/75">
              We keep the process simple: sellers submit a product, our team
              approves it, buyers pay securely and download instantly.
            </p>
          </Reveal>

          <RevealGroup className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {GLANCE.map((item) => (
              <RevealItem key={item.value}>
                <div className="rounded-box border border-base-300 bg-base-100 p-6">
                  <p className="text-4xl font-extrabold text-primary">{item.value}</p>
                  <p className="mt-1 text-sm text-base-content/70">{item.label}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="bg-base-200/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What we stand for"
            title="The values behind the marketplace"
          />
          <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <RevealItem key={title} className="h-full">
                <div className="h-full rounded-box border border-base-300 bg-base-100 p-6">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon size={24} />
                  </span>
                  <h3 className="mb-2 text-lg font-bold">{title}</h3>
                  <p className="text-sm leading-relaxed text-base-content/70">{text}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <RevealGroup className="grid gap-6 lg:grid-cols-2">
          <RevealItem className="h-full">
            <div className="flex h-full flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-8">
              <ShieldCheck size={28} className="text-primary" />
              <h3 className="text-2xl font-extrabold">For buyers</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-base-content/75">
                <li>Search and filter by category, price, rating and file type.</li>
                <li>Pay securely and download your files straight away.</li>
                <li>Read reviews from verified buyers before you decide.</li>
              </ul>
              <Link href="/explore" className="btn btn-primary mt-auto w-fit">
                Explore products <ArrowRight size={16} />
              </Link>
            </div>
          </RevealItem>

          <RevealItem className="h-full">
            <div className="flex h-full flex-col gap-4 rounded-box border border-base-300 bg-base-100 p-8">
              <HeartHandshake size={28} className="text-secondary" />
              <h3 className="text-2xl font-extrabold">For sellers</h3>
              <ul className="list-disc space-y-1.5 pl-5 text-base-content/75">
                <li>Apply once, then upload and manage your own products.</li>
                <li>Keep 90% of every sale and follow your earnings.</li>
                <li>Get a public profile that shows all your products.</li>
              </ul>
              <Link href="/become-a-seller" className="btn btn-outline mt-auto w-fit">
                Become a seller <ArrowRight size={16} />
              </Link>
            </div>
          </RevealItem>
        </RevealGroup>
      </section>
    </>
  );
}