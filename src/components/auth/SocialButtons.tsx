"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FaGoogle } from "react-icons/fa6";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { AFTER_LOGIN_PATH } from "@/lib/constants";
import { safeRedirect, withParams } from "@/lib/redirect";

const SOCIAL_ERRORS: Record<string, string> = {
  access_denied: "Sign-in was cancelled. Please try again.",
  account_not_linked:
    "This email is already registered with a different sign-in method.",
  unable_to_link_account:
    "We couldn't link this account. Try your email and password.",
  email_not_found: "Google did not share an email address.",
};

export default function SocialButtons({
  mode,
}: {
  mode: "login" | "register";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  // Show an error toast when Google sends the user back with ?error=...
  useEffect(() => {
    const code = searchParams.get("error");
    if (!code) return;

    toast.error(
      SOCIAL_ERRORS[code] ?? "Google sign-in failed. Please try again.",
      { toastId: "social-error" },
    );

    const next = new URLSearchParams(searchParams.toString());
    next.delete("error");
    next.delete("error_description");
    const rest = next.toString();
    router.replace(rest ? `${pathname}?${rest}` : pathname);
  }, [searchParams, pathname, router]);

  // Pressing Back from Google can restore this page with a stuck spinner
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setLoading(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function handleGoogle() {
    setLoading(true);

    const target = safeRedirect(searchParams.get("redirect"));
    const redirectParam =
      target === AFTER_LOGIN_PATH
        ? ""
        : `?redirect=${encodeURIComponent(target)}`;

    // The browser leaves for Google, so the success toast is shown by
    // SocialAuthToast on the page the user lands on
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: withParams(target, { social: "google" }),
      newUserCallbackURL: withParams(target, { social: "google", new: "1" }),
      errorCallbackURL: `/${mode}${redirectParam}`,
    });

    if (error) {
      toast.error(
        error.message || "Could not start Google sign-in. Please try again.",
      );
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        className="btn btn-outline w-full"
        onClick={handleGoogle}
        disabled={loading}
      >
        {loading ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          <FaGoogle />
        )}
        Continue with Google
      </button>
      <div className="divider my-2 text-xs uppercase text-base-content/50">
        or continue with email
      </div>
    </div>
  );
}
