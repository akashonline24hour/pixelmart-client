"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// The site footer is for public pages. Dashboards use their own layout.
export default function FooterGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return <>{children}</>;
}
