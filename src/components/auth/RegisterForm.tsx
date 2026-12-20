"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, Lock, Mail, User, X } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { AFTER_LOGIN_PATH } from "@/lib/constants";
import { safeRedirect } from "@/lib/redirect";
import {
  EMAIL_PATTERN,
  checkPassword,
  isHttpsUrl,
  passwordError,
} from "@/lib/validators";
import SocialButtons from "@/components/auth/SocialButtons";
import ImageField from "@/components/ui/ImageField";

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

// Defined outside the form so React doesn't recreate it on every render
function Rule({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li
      className={`flex items-center gap-1.5 text-xs ${
        ok ? "text-success" : "text-base-content/50"
      }`}
    >
      {ok ? <Check size={13} /> : <X size={13} />} {children}
    </li>
  );
}

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const checks = checkPassword(password);
  const target = safeRedirect(searchParams.get("redirect"));
  const loginHref =
    target === AFTER_LOGIN_PATH
      ? "/login"
      : `/login?redirect=${encodeURIComponent(target)}`;

  function validate(): string | null {
    if (name.trim().length < 2 || name.trim().length > 60)
      return "Name must be 2 to 60 characters";
    if (!EMAIL_PATTERN.test(email.trim()))
      return "Please enter a valid email address";
    const passwordProblem = passwordError(password);
    if (passwordProblem) return passwordProblem;
    if (uploading) return "Please wait for the photo to finish uploading";
    if (image.trim() && !isHttpsUrl(image.trim()))
      return "The photo link must start with https://";
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: image.trim() || undefined,
    });

    if (error) {
      toast.error(error.message || "Registration failed");
      setLoading(false);
      return;
    }

    toast.success("Account created successfully! Welcome to PixelMart.");
    router.replace(target);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <SocialButtons mode="register" />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <span className={labelClass}>Full name</span>
          <label className="input w-full">
            <User size={16} className="opacity-50" />
            <input
              type="text"
              className="grow"
              placeholder="Your full name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        </div>

        <div>
          <span className={labelClass}>Email address</span>
          <label className="input w-full">
            <Mail size={16} className="opacity-50" />
            <input
              type="email"
              className="grow"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
        </div>

        <div>
          <span className={labelClass}>Password</span>
          <label className="input w-full">
            <Lock size={16} className="opacity-50" />
            <input
              type={showPassword ? "text" : "password"}
              className="grow"
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-ghost btn-xs btn-circle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </label>
          <ul className="mt-2 space-y-1">
            <Rule ok={checks.minLength}>At least 6 characters</Rule>
            <Rule ok={checks.upper}>One uppercase letter (A-Z)</Rule>
            <Rule ok={checks.lower}>One lowercase letter (a-z)</Rule>
          </ul>
        </div>

        <ImageField
          label="Profile photo (optional)"
          shape="round"
          value={image}
          onChange={setImage}
          onUploadingChange={setUploading}
        />

        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={loading || uploading}
        >
          {loading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            "Create account"
          )}
        </button>
      </form>

      <p className="text-center text-sm text-base-content/70">
        Already have an account?{" "}
        <Link href={loginHref} className="link font-semibold text-primary">
          Log in
        </Link>
      </p>
    </div>
  );
}
