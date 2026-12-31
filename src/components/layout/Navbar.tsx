"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogOut, Menu, ShoppingCart, X } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { DASHBOARD_HOME, NAV_LINKS } from "@/lib/constants";
import { toRole } from "@/lib/roles";
import { useCartCount } from "@/hooks/useCartCount";
import Logo from "@/components/layout/Logo";
import UserAvatar from "@/components/layout/UserAvatar";
import ThemeToggle from "@/components/layout/ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = toRole(user?.role);
  const cartCount = useCartCount(Boolean(user) && role === "buyer");

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const desktopLink = (href: string) =>
    `relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive(href)
        ? "text-primary after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary"
        : "text-base-content/70 hover:text-base-content"
    }`;

  const mobileLink = (href: string) =>
    `block rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      isActive(href)
        ? "bg-primary/10 text-primary"
        : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
    }`;

  async function handleLogout() {
    setLoggingOut(true);
    const { error } = await authClient.signOut();
    setLoggingOut(false);

    if (error) {
      toast.error(error.message || "Could not log out. Please try again.");
      return;
    }

    setOpen(false);
    toast.success("Logged out successfully");
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100/85 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo and website name */}
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <Logo size={34} className="text-base-content" />
          <span className="text-xl font-extrabold tracking-tight">
            Pixel<span className="text-primary">Mart</span>
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={desktopLink(link.href)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="skeleton h-9 w-48 rounded-lg" />
          ) : user ? (
            <>
              {role === "buyer" && (
                <Link
                  href="/cart"
                  className="btn btn-ghost btn-sm btn-square indicator"
                  aria-label={`Cart, ${cartCount} items`}
                  title="Cart"
                >
                  <ShoppingCart size={18} />
                  {cartCount > 0 && (
                    <span className="badge badge-primary badge-xs indicator-item">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              <UserAvatar
                key={user.image ?? "no-photo"}
                name={user.name}
                image={user.image}
              />
              <span className="badge badge-outline badge-sm capitalize">
                {role}
              </span>
              <Link
                href={DASHBOARD_HOME[role]}
                className="btn btn-ghost btn-sm"
              >
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="btn btn-ghost btn-square"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="border-t border-base-300 bg-base-100 lg:hidden"
        >
          <ul className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={mobileLink(link.href)}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto max-w-7xl px-4 pb-5 sm:px-6">
            {isPending ? (
              <div className="skeleton h-9 w-full rounded-lg" />
            ) : user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    key={user.image ?? "no-photo"}
                    name={user.name}
                    image={user.image}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs capitalize text-base-content/60">
                      {role}
                    </p>
                  </div>
                </div>

                {role === "buyer" && (
                  <Link
                    href="/cart"
                    className="btn btn-outline btn-sm w-full"
                    onClick={() => setOpen(false)}
                  >
                    <ShoppingCart size={16} /> Cart ({cartCount})
                  </Link>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={DASHBOARD_HOME[role]}
                    className="btn btn-primary btn-sm"
                    onClick={() => setOpen(false)}
                  >
                    <LayoutDashboard size={16} /> Dashboard
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  className="btn btn-outline btn-sm"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="btn btn-primary btn-sm"
                  onClick={() => setOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
