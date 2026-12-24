"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { DASHBOARD_HOME } from "@/lib/constants";
import { toRole } from "@/lib/roles";

export default function BuyerGuard({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <div className="skeleton h-64 w-full" />;

  const user = session?.user;
  // Logged-out visitors are redirected by proxy.ts before they get here
  if (!user) return null;

  const role = toRole(user.role);
  if (role !== "buyer") {
    return (
      <div className="card mx-auto max-w-md border border-base-300 bg-base-100">
        <div className="card-body items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShoppingBag size={28} />
          </span>
          <h2 className="text-lg font-bold">Only buyers can shop</h2>
          <p className="text-sm text-base-content/70">
            You are logged in as a {role}. The cart and checkout are for buyer
            accounts.
          </p>
          <Link href={DASHBOARD_HOME[role]} className="btn btn-primary btn-sm">
            Go to my dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
