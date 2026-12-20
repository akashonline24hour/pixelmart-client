import type { ReactNode } from "react";
import { Download, ShieldCheck, Sparkles } from "lucide-react";
import Logo from "@/components/layout/Logo";

const PERKS = [
  { icon: ShieldCheck, text: "Secure purchases with verified payments" },
  { icon: Download, text: "Instant downloads right after you buy" },
  { icon: Sparkles, text: "Creator-friendly tools for independent sellers" },
];

const TYPES = [
  "UI kits",
  "Templates",
  "Source code",
  "Illustrations",
  "E-books",
];

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-center gap-8 overflow-hidden bg-neutral p-12 text-neutral-content lg:flex">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <Logo size={48} className="text-neutral-content" />
          <span className="text-3xl font-extrabold tracking-tight">
            Pixel<span className="text-accent">Mart</span>
          </span>
        </div>

        <div className="relative max-w-md space-y-3">
          <h2 className="text-4xl font-extrabold leading-tight">
            Create. Sell. Download.
          </h2>
          <p className="text-neutral-content/70">
            The marketplace where independent creators publish digital assets
            and buyers find exactly what their next project needs.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-2">
          {TYPES.map((type) => (
            <span
              key={type}
              className="rounded-full border border-neutral-content/20 px-3 py-1 text-xs font-semibold text-neutral-content/80"
            >
              {type}
            </span>
          ))}
        </div>

        <ul className="relative space-y-4">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Icon size={18} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="text-sm text-base-content/70">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
