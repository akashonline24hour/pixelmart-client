"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Lightbulb, Send, Sparkles, TriangleAlert } from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import type { AiResult } from "@/types/ai";
import ProductCard from "@/components/products/ProductCard";

const EXAMPLES = [
  "A clean landing page template for a SaaS startup",
  "A set of icons for a mobile app",
  "An e-book template about productivity",
  "Illustrations for a children's website",
];

type State =
  | { status: "idle" }
  | { status: "loading"; message: string }
  | { status: "done"; message: string; result: AiResult }
  | { status: "error"; message: string; error: string };

export default function AiFinder() {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const [hint, setHint] = useState("");

  async function ask(raw: string) {
    const message = raw.trim();
    if (message.length < 3) {
      setHint("Describe what you need in a few words.");
      return;
    }
    setHint("");
    setState({ status: "loading", message });

    try {
      const result = await apiFetch<AiResult>("/ai/recommend", {
        method: "POST",
        body: { message },
        auth: false,
      });
      setState({ status: "done", message, result });
    } catch (err) {
      setState({
        status: "error",
        message,
        error:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(text);
  }

  const loading = state.status === "loading";

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label className="block">
          <span className="sr-only">What are you looking for?</span>
          <textarea
            className="textarea h-28 w-full"
            maxLength={300}
            placeholder="Describe what you need, for example: a modern portfolio template for a photographer"
            value={text}
            onChange={(event) => setText(event.target.value)}
            disabled={loading}
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-base-content/60">{text.length}/300</p>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <>
                <Sparkles size={16} /> Find products <Send size={14} />
              </>
            )}
          </button>
        </div>

        {hint && <p className="text-sm text-error">{hint}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs text-base-content/60">
            <Lightbulb size={14} /> Try:
          </span>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              disabled={loading}
              className="rounded-full border border-base-300 px-3 py-1 text-xs text-base-content/70 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
              onClick={() => {
                setText(example);
                ask(example);
              }}
            >
              {example}
            </button>
          ))}
        </div>
      </form>

      {state.status === "loading" && (
        <div className="space-y-4" role="status" aria-live="polite">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <span className="loading loading-dots loading-sm" />
            Finding the best matches for you...
          </p>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="skeleton h-96 w-full" />
            ))}
          </div>
        </div>
      )}

      {state.status === "error" && (
        <div role="alert" className="alert alert-error alert-soft">
          <TriangleAlert size={20} />
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold">
                The AI assistant could not help this time
              </p>
              <p className="text-sm">{state.error}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => ask(state.message)}
              >
                Try again
              </button>
              <Link
                href={`/explore?q=${encodeURIComponent(state.message)}`}
                className="btn btn-outline btn-sm"
              >
                Search products instead
              </Link>
            </div>
          </div>
        </div>
      )}

      {state.status === "done" && (
        <div className="space-y-5">
          <div className="flex gap-3 rounded-box border border-primary/30 bg-primary/5 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-content">
              <Sparkles size={18} />
            </span>
            <p className="text-sm leading-relaxed">{state.result.reply}</p>
          </div>

          {state.result.products.length === 0 ? (
            <p className="text-sm text-base-content/70">
              Nothing matched exactly.{" "}
              <Link
                href={`/explore?q=${encodeURIComponent(state.message)}`}
                className="link font-semibold text-primary"
              >
                Search all products
              </Link>{" "}
              or try describing it differently.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {state.result.products.map((product) => (
                <div key={product._id} className="flex h-full flex-col gap-2">
                  <div className="flex-1">
                    <ProductCard product={product} />
                  </div>
                  <p className="rounded-box bg-primary/5 p-3 text-xs leading-relaxed text-base-content/80">
                    <span className="font-bold text-primary">
                      Why it fits:{" "}
                    </span>
                    {product.reason}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-base-content/50">
            Suggestions are made by AI and can be imperfect. Prices and product
            details always come from our catalog.
          </p>
        </div>
      )}
    </div>
  );
}
