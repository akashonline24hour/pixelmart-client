import type { Metadata } from "next";
import Link from "next/link";
import { Ban, ShieldAlert } from "lucide-react";

export const metadata: Metadata = { title: "Unauthorized" };

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const blocked = reason === "blocked";

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warning/15 text-warning">
        {blocked ? <Ban size={32} /> : <ShieldAlert size={32} />}
      </span>
      <p className="text-sm font-bold uppercase tracking-widest text-secondary">
        Error 403
      </p>
      <h1 className="text-3xl font-extrabold">
        {blocked ? "Your account is blocked" : "You do not have access"}
      </h1>
      <p className="text-sm text-base-content/70">
        {blocked
          ? "An administrator has blocked this account, so you cannot buy, sell or use your dashboard. If you think this is a mistake, please contact support."
          : "Your account is not allowed to open this page. If you think this is a mistake, log in with a different account or contact support."}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link href="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link
          href={blocked ? "/contact" : "/login"}
          className="btn btn-outline"
        >
          {blocked ? "Contact support" : "Log in"}
        </Link>
      </div>
    </div>
  );
}
