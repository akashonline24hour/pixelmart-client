import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DASHBOARD_HOME } from "@/lib/constants";
import { toRole } from "@/lib/roles";

export default async function ProfileRedirectPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?redirect=/profile");

  const role = toRole(session.user.role);
  redirect(`${DASHBOARD_HOME[role]}/profile`);
}
