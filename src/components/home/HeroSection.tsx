"use client";

import Link from "next/link";
import { Suspense } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import AssetMosaic from "@/components/home/AssetMosaic";
import ProductSearch from "@/components/products/ProductSearch";

const POPULAR = ["UI kit", "Landing page", "Figma", "Illustration", "E-book"];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-neutral text-neutral-content">
      <div className="pointer-events-none absolute -left-24 -top-24 -z-10 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 -z-10 h-96 w-96 rounded-full bg-accent/15 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:py-24">
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <span className="badge badge-accent badge-lg font-semibold">
            Digital creative marketplace
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Find the digital assets your next project{" "}
            <span className="text-accent">needs</span>
          </h1>
          <p className="max-w-xl text-lg text-neutral-content/75">
            Website templates, UI kits, source code, illustrations and more,
            made by independent creators. Buy securely and download instantly.
          </p>

          <div className="max-w-xl text-base-content">
            <Suspense fallback={<div className="skeleton h-14 w-full" />}>
              <ProductSearch large />
            </Suspense>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-neutral-content/60">Popular:</span>
            {POPULAR.map((term) => (
              <Link
                key={term}
                href={`/explore?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-neutral-content/20 px-3 py-1 text-neutral-content/80 transition-colors hover:border-accent hover:text-accent"
              >
                {term}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link href="/explore" className="btn btn-primary btn-lg">
                Explore products <ArrowRight size={18} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/become-a-seller"
                className="btn btn-lg border-neutral-content/30 bg-transparent text-neutral-content hover:bg-neutral-content/10"
              >
                Become a seller
              </Link>
            </motion.div>
          </div>
        </motion.div>

        <AssetMosaic />
      </div>
    </section>
  );
}
