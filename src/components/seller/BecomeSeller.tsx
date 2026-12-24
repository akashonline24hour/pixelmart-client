"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  Clock,
  ShieldCheck,
  Store,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { ApiError, apiFetch } from "@/lib/api";
import { DASHBOARD_HOME, EXPERIENCE_LEVELS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { isHttpsUrl } from "@/lib/validators";
import { toRole } from "@/lib/roles";
import type { Category } from "@/types/product";
import type { ApplicationStatus, SellerApplication } from "@/types/seller";
import StatusBadge from "@/components/ui/StatusBadge";

const PHONE_PATTERN = /^[+\d][\d\s\-()]{5,19}$/;

const labelClass =
  "mb-1 block text-xs font-semibold uppercase tracking-wider text-base-content/70";

const BENEFITS = [
  { icon: Wallet, text: "Keep 90% of every sale" },
  { icon: ShieldCheck, text: "Your files stay in private storage" },
  { icon: BadgeCheck, text: "Products are reviewed before they go live" },
];

function ApplicationSteps({ status }: { status: ApplicationStatus }) {
  return (
    <ul className="steps w-full">
      <li className="step step-primary">Submitted</li>
      <li className="step step-primary">Under review</li>
      <li
        className={`step ${
          status === "approved"
            ? "step-primary"
            : status === "rejected"
              ? "step-error"
              : ""
        }`}
      >
        {status === "rejected" ? "Rejected" : "Approved"}
      </li>
    </ul>
  );
}

function ApplicationForm({
  initial,
  onSubmitted,
}: {
  initial?: SellerApplication | null;
  onSubmitted: () => void;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [storeName, setStoreName] = useState(initial?.storeName ?? "");
  const [storeDescription, setStoreDescription] = useState(
    initial?.storeDescription ?? "",
  );
  const [category, setCategory] = useState(initial?.category ?? "");
  const [experience, setExperience] = useState(initial?.experience ?? "");
  const [portfolioUrl, setPortfolioUrl] = useState(initial?.portfolioUrl ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<Category[]>("/categories", { auth: false })
      .then((data) => {
        if (!cancelled) setCategories(data);
      })
      .catch(() => toast.error("Could not load the categories"));
    return () => {
      cancelled = true;
    };
  }, []);

  function validate(): string | null {
    if (storeName.trim().length < 3 || storeName.trim().length > 60)
      return "Store name must be 3 to 60 characters";
    if (
      storeDescription.trim().length < 30 ||
      storeDescription.trim().length > 600
    )
      return "Store description must be 30 to 600 characters";
    if (!category) return "Choose the category you will sell in";
    if (!experience) return "Choose your experience level";
    if (portfolioUrl.trim() && !isHttpsUrl(portfolioUrl.trim()))
      return "The portfolio link must start with https://";
    if (!PHONE_PATTERN.test(phone.trim()))
      return "Enter a valid contact number";
    if (!accepted) return "You must accept the seller terms to apply";
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }

    setSaving(true);
    try {
      const result = await apiFetch<{ message: string }>(
        "/seller-applications",
        {
          method: "POST",
          body: {
            storeName: storeName.trim(),
            storeDescription: storeDescription.trim(),
            category,
            experience,
            portfolioUrl: portfolioUrl.trim(),
            phone: phone.trim(),
            acceptedTerms: accepted,
          },
        },
      );
      toast.success(result.message);
      onSubmitted();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not send your application",
      );
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <span className={labelClass}>Store name</span>
        <input
          className="input w-full"
          placeholder="e.g. Nova Studio"
          value={storeName}
          onChange={(event) => setStoreName(event.target.value)}
        />
      </div>

      <div>
        <span className={labelClass}>Store description</span>
        <textarea
          className="textarea h-32 w-full"
          maxLength={600}
          placeholder="What will you sell, and what makes your work special?"
          value={storeDescription}
          onChange={(event) => setStoreDescription(event.target.value)}
        />
        <p className="mt-1 text-right text-xs text-base-content/60">
          {storeDescription.length}/600
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={labelClass}>Main category</span>
          <select
            className="select w-full"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Choose a category</option>
            {categories.map((item) => (
              <option key={item._id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className={labelClass}>Experience</span>
          <select
            className="select w-full"
            value={experience}
            onChange={(event) => setExperience(event.target.value)}
          >
            <option value="">Choose your level</option>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={labelClass}>Portfolio link (optional)</span>
          <input
            type="url"
            className="input w-full"
            placeholder="https://your-portfolio.com"
            value={portfolioUrl}
            onChange={(event) => setPortfolioUrl(event.target.value)}
          />
        </div>
        <div>
          <span className={labelClass}>Contact number</span>
          <input
            type="tel"
            className="input w-full"
            placeholder="+880 1700-000000"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="checkbox checkbox-primary checkbox-sm mt-0.5"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
        />
        <span>
          I agree to the{" "}
          <Link
            href="/terms"
            target="_blank"
            className="link font-semibold text-primary"
          >
            Terms &amp; Conditions
          </Link>
          , including the 10% platform commission on each sale.
        </span>
      </label>

      <button
        type="submit"
        className="btn btn-primary w-full sm:w-auto"
        disabled={saving}
      >
        {saving ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          "Submit application"
        )}
      </button>
    </form>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="card border border-base-300 bg-base-100">
      <div className="card-body gap-5">{children}</div>
    </div>
  );
}

export default function BecomeSeller() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const userId = user?.id;
  const role = user ? toRole(user.role) : null;

  const [loaded, setLoaded] = useState<{
    application: SellerApplication | null;
  } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId || role !== "buyer") return;
    let cancelled = false;

    apiFetch<{ application: SellerApplication | null }>(
      "/seller-applications/mine",
    )
      .then((data) => {
        if (!cancelled) setLoaded(data);
      })
      .catch(() => {
        if (!cancelled) setLoaded({ application: null });
      });

    return () => {
      cancelled = true;
    };
  }, [userId, role, reloadKey]);

  function reload() {
    setLoaded(null);
    setReloadKey((value) => value + 1);
  }

  let content: React.ReactNode;

  if (isPending || (role === "buyer" && loaded === null)) {
    content = <div className="skeleton h-96 w-full" />;
  } else if (!user || !role) {
    content = null; // proxy.ts sends logged-out visitors to Login
  } else if (role === "seller") {
    content = (
      <Card>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
            <Store size={28} />
          </span>
          <h2 className="text-xl font-bold">You are already a seller</h2>
          <p className="text-sm text-base-content/70">
            Add and manage your products from your seller dashboard.
          </p>
          <Link href={DASHBOARD_HOME.seller} className="btn btn-primary btn-sm">
            Go to my seller dashboard
          </Link>
        </div>
      </Card>
    );
  } else if (role === "admin") {
    content = (
      <Card>
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-xl font-bold">Admins do not need to apply</h2>
          <p className="text-sm text-base-content/70">
            Seller applications are reviewed from the admin dashboard.
          </p>
          <Link href={DASHBOARD_HOME.admin} className="btn btn-primary btn-sm">
            Go to the admin dashboard
          </Link>
        </div>
      </Card>
    );
  } else {
    const application = loaded?.application ?? null;

    if (application?.status === "pending") {
      content = (
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Your application is being reviewed
              </h2>
              <p className="mt-1 text-sm text-base-content/70">
                Submitted on {formatDate(application.submittedAt)}. We will
                update this page as soon as an admin decides.
              </p>
            </div>
            <StatusBadge status="pending" />
          </div>
          <ApplicationSteps status="pending" />
          <dl className="grid gap-4 rounded-box bg-base-200 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Store
              </dt>
              <dd className="font-semibold">{application.storeName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-base-content/60">
                Category
              </dt>
              <dd className="font-semibold">{application.category}</dd>
            </div>
          </dl>
          <p className="flex items-center gap-2 text-xs text-base-content/60">
            <Clock size={14} /> Until it is approved, you can keep shopping as a
            buyer.
          </p>
        </Card>
      );
    } else if (application?.status === "approved") {
      // The role in this tab is out of date, so a reload shows the seller dashboard
      content = (
        <Card>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <BadgeCheck size={28} />
            </span>
            <h2 className="text-xl font-bold">Your application was approved</h2>
            <p className="text-sm text-base-content/70">
              Welcome aboard! Open your seller dashboard to add your first
              product.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => window.location.assign("/dashboard")}
            >
              Go to my dashboard
            </button>
          </div>
        </Card>
      );
    } else {
      content = (
        <Card>
          {application?.status === "rejected" && (
            <div role="alert" className="alert alert-error alert-soft">
              <TriangleAlert size={20} />
              <div>
                <p className="font-bold">Your last application was rejected</p>
                <p className="text-sm">Reason: {application.reviewNote}</p>
                <p className="text-sm">You can fix it below and apply again.</p>
              </div>
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold">
              {application ? "Apply again" : "Tell us about your store"}
            </h2>
            <p className="mt-1 text-sm text-base-content/70">
              An admin reviews every application.
            </p>
          </div>
          <ApplicationForm initial={application} onSubmitted={reload} />
        </Card>
      );
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
      <aside className="space-y-5 rounded-box bg-neutral p-6 text-neutral-content lg:sticky lg:top-24">
        <h2 className="text-2xl font-extrabold leading-tight">
          Sell your digital work on PixelMart
        </h2>
        <p className="text-sm text-neutral-content/70">
          Apply once. When an admin approves you, your account becomes a seller
          account and you can start uploading products.
        </p>
        <ul className="space-y-3">
          {BENEFITS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Icon size={18} />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-w-0">{content}</div>
    </div>
  );
}
