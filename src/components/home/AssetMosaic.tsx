"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Code2,
  LayoutGrid,
  LayoutTemplate,
  Presentation,
  Shapes,
  type LucideIcon,
} from "lucide-react";

type Tile = { label: string; icon: LucideIcon; preview: ReactNode };

const TILES: Tile[] = [
  {
    label: "Website templates",
    icon: LayoutTemplate,
    preview: (
      <div className="h-full rounded-lg bg-base-100 p-2">
        <div className="mb-1.5 flex gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-error" />
          <i className="h-1.5 w-1.5 rounded-full bg-warning" />
          <i className="h-1.5 w-1.5 rounded-full bg-success" />
        </div>
        <div className="h-7 rounded bg-primary/80" />
        <div className="mt-1.5 grid grid-cols-3 gap-1">
          <div className="h-6 rounded bg-base-300" />
          <div className="h-6 rounded bg-base-300" />
          <div className="h-6 rounded bg-base-300" />
        </div>
      </div>
    ),
  },
  {
    label: "UI kits",
    icon: LayoutGrid,
    preview: (
      <div className="flex h-full flex-col justify-center gap-2 rounded-lg bg-base-100 p-2.5">
        <div className="flex items-center gap-2">
          <div className="h-4 w-12 rounded-full bg-primary" />
          <div className="h-4 w-8 rounded bg-accent" />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-4 w-8 items-center justify-end rounded-full bg-secondary px-0.5">
            <i className="h-3 w-3 rounded-full bg-base-100" />
          </div>
          <div className="h-4 flex-1 rounded border border-base-300" />
        </div>
      </div>
    ),
  },
  {
    label: "Source code",
    icon: Code2,
    preview: (
      <div className="flex h-full flex-col justify-center gap-1.5 rounded-lg bg-black/70 p-2.5">
        <div className="h-1.5 w-2/3 rounded bg-accent" />
        <div className="ml-3 h-1.5 w-1/2 rounded bg-primary" />
        <div className="ml-3 h-1.5 w-3/5 rounded bg-secondary" />
        <div className="h-1.5 w-1/3 rounded bg-accent" />
      </div>
    ),
  },
  {
    label: "Illustrations",
    icon: Shapes,
    preview: (
      <div className="flex h-full items-center justify-center rounded-lg bg-base-100">
        <div className="h-10 w-10 rounded-full bg-secondary" />
        <div className="-ml-4 h-10 w-10 rounded-full bg-accent/90" />
        <div className="-ml-4 h-8 w-8 rotate-12 rounded-lg bg-primary/90" />
      </div>
    ),
  },
  {
    label: "E-books",
    icon: BookOpen,
    preview: (
      <div className="flex h-full items-center justify-center rounded-lg bg-base-100">
        <div className="flex h-[4.25rem] w-12 flex-col justify-end gap-1 rounded-r-md border-l-4 border-primary bg-base-200 p-1.5">
          <div className="h-1 w-full rounded bg-base-content/30" />
          <div className="h-1 w-2/3 rounded bg-base-content/30" />
        </div>
      </div>
    ),
  },
  {
    label: "Presentations",
    icon: Presentation,
    preview: (
      <div className="flex h-full items-end justify-center gap-1.5 rounded-lg bg-base-100 p-2.5">
        <div className="h-5 w-3 rounded-t bg-primary/60" />
        <div className="h-9 w-3 rounded-t bg-primary" />
        <div className="h-7 w-3 rounded-t bg-accent" />
        <div className="h-12 w-3 rounded-t bg-secondary" />
      </div>
    ),
  },
];

export default function AssetMosaic() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TILES.map(({ label, icon: Icon, preview }, index) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 + index * 0.08 }}
        >
          {/* The slow floating motion is skipped when the visitor prefers reduced motion */}
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={{
              duration: 5 + index * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.3,
            }}
            className="rounded-2xl border border-neutral-content/10 bg-neutral-content/5 p-3 backdrop-blur"
          >
            <div className="h-24">{preview}</div>
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-neutral-content/80">
              <Icon size={14} className="text-accent" /> {label}
            </p>
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}
