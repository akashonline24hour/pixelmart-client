"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function SellerCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-content sm:px-12"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-secondary/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 -z-10 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />

        <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Turn your creative work into income
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-primary-content/85">
          Apply to become a seller, upload your digital products and keep 90% of
          every sale.
        </p>
        <motion.div
          className="mt-8 inline-block"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
        >
          <Link
            href="/become-a-seller"
            className="btn btn-lg border-0 bg-accent text-accent-content hover:bg-accent/90"
          >
            Become a seller <ArrowRight size={18} />
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
