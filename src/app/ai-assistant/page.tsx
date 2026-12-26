import type { Metadata } from "next";
import AiFinder from "@/components/ai/AiFinder";

export const metadata: Metadata = { title: "AI Product Finder" };

export default function AiAssistantPage() {
  return (
    <>
      <section className="bg-neutral text-neutral-content">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-accent">
            AI product finder
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Tell us what you need. We will find it.
          </h1>
          <p className="mt-3 max-w-2xl text-neutral-content/70">
            Describe your project in your own words, and our AI assistant picks
            the best matching products from the marketplace.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <AiFinder />
      </div>
    </>
  );
}
