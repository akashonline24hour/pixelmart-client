"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  CreditCard,
  LayoutDashboard,
  Menu,
  Package,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/constants";
import { toRole } from "@/lib/roles";
import UserAvatar from "@/components/layout/UserAvatar";

type NavItem = { label: string; href: string; icon: LucideIcon };

const NAV: Record<Role, NavItem[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    {
      label: "My Purchases",
      href: "/dashboard/buyer/purchases",
      icon: ShoppingBag,
    },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    {
      label: "Add Product",
      href: "/dashboard/seller/products/add",
      icon: PlusCircle,
    },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package },
    { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/seller/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Seller Applications",
      href: "/dashboard/admin/sellers",
      icon: Store,
    },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Orders", href: "/dashboard/admin/orders", icon: Receipt },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserRound },
  ],
};

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);

  if (isPending) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col lg:flex-row">
        <div className="skeleton h-20 w-full lg:h-auto lg:w-64" />
        <div className="skeleton m-4 h-64 flex-1 lg:m-8" />
      </div>
    );
  }

  const user = session?.user;
  // Logged-out visitors are redirected by proxy.ts before they get here
  if (!user) return null;

  const role = toRole(user.role);
  const items = NAV[role];

  // The longest matching link wins, so "My Products" is not lit up on the Add Product page
  const activeHref = items
    .filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col lg:flex-row">
      <aside className="border-b border-base-300 bg-base-100 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        {/* Profile section */}
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:flex-col lg:items-start lg:px-5 lg:py-6">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar
              key={user.image ?? "no-photo"}
              name={user.name}
              image={user.image}
              size={44}
            />
            <div className="min-w-0 space-y-1">
              <p className="truncate text-sm font-bold">{user.name}</p>
              <span className="badge badge-outline badge-sm capitalize">
                {role}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm lg:hidden"
            aria-expanded={open}
            aria-controls="dashboard-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />} Menu
          </button>
        </div>

        <nav
          id="dashboard-menu"
          aria-label="Dashboard"
          className={`${open ? "block" : "hidden"} px-3 pb-4 lg:block lg:pb-6`}
        >
          <ul className="menu w-full gap-1 p-0">
            {items.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={href === activeHref ? "menu-active" : ""}
                  aria-current={href === activeHref ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={18} /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <section className="min-w-0 flex-1 bg-base-200/50 p-4 sm:p-6 lg:p-8">
        {children}
      </section>
    </div>
  );
}
