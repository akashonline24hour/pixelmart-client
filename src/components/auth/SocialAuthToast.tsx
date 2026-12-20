"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

// Shows a toast after Google sign-in, then cleans the URL
export default function SocialAuthToast() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;

    const params = new URLSearchParams(window.location.search);
    if (!params.get("social")) return;

    if (session) {
      toast.success(
        params.get("new")
          ? "Account created successfully with Google!"
          : "Welcome back! Signed in with Google.",
        { toastId: "social-auth" },
      );
    }

    params.delete("social");
    params.delete("new");
    const rest = params.toString();
    const path = window.location.pathname;
    router.replace(rest ? `${path}?${rest}` : path);
  }, [isPending, session, router]);

  return null;
}
