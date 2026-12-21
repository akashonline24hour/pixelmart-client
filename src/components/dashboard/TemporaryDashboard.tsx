"use client";

import { authClient } from "@/lib/auth-client";
import { toRole } from "@/lib/roles";
import UserAvatar from "@/components/layout/UserAvatar";

// Temporary. The real dashboards (sidebar, charts, tables) are built in a later step.
export default function TemporaryDashboard({ title }: { title: string }) {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="skeleton h-56 w-full" />
      </div>
    );
  }

  // Logged-out visitors are redirected by proxy.ts before they get here
  if (!user) return null;

  const role = toRole(user.role);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>

      <div className="card border border-base-300 bg-base-200">
        <div className="card-body gap-5">
          <div className="flex items-center gap-4">
            <UserAvatar name={user.name} image={user.image} size={64} />
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{user.name}</p>
              <p className="truncate text-sm text-base-content/70">
                {user.email}
              </p>
            </div>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Role
              </dt>
              <dd className="font-bold capitalize">{role}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Account status
              </dt>
              <dd className="font-bold capitalize">
                {user.status ?? "active"}
              </dd>
            </div>
          </dl>

          <p className="text-xs text-base-content/60">
            This is a temporary page. The full {role} dashboard is built in a
            later step.
          </p>
        </div>
      </div>
    </div>
  );
}
