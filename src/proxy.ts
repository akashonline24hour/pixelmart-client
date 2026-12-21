import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { DASHBOARD_HOME, type Role } from "@/lib/constants";
import { toRole } from "@/lib/roles";

const AUTH_PAGES = ["/login", "/register"];

// Dashboard sections that only one role may open
const ROLE_SECTIONS: { prefix: string; role: Role }[] = [
  { prefix: "/dashboard/buyer", role: "buyer" },
  { prefix: "/dashboard/seller", role: "seller" },
  { prefix: "/dashboard/admin", role: "admin" },
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Check the real session (not just that a cookie exists)
  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    session = null;
  }

  const user = session?.user as
    | { role?: unknown; status?: unknown }
    | undefined;
  const role = toRole(user?.role);

  // Login and register: logged-in users go to their own dashboard
  if (AUTH_PAGES.includes(pathname)) {
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Everything else in the matcher is private
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // Blocked accounts lose access to every private page
  if (user?.status === "blocked") {
    return NextResponse.redirect(
      new URL("/unauthorized?reason=blocked", request.url),
    );
  }

  // /dashboard sends each role to its own dashboard. The query is kept,
  // so the "signed in with Google" toast still works.
  if (pathname === "/dashboard") {
    const home = new URL(DASHBOARD_HOME[role], request.url);
    home.search = request.nextUrl.search;
    return NextResponse.redirect(home);
  }

  // A role can only open its own dashboard section
  const section = ROLE_SECTIONS.find(
    (item) =>
      pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
  );
  if (section && section.role !== role) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/become-a-seller",
    "/profile",
    "/cart",
    "/checkout/:path*",
    "/payment/:path*",
  ],
};