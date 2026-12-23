"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

export default function ProductSearch({
  placeholder = "Search products, creators, software or asset types",
  large = false,
  className = "",
}: {
  placeholder?: string;
  large?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // On Explore, keep the other filters. Elsewhere, start fresh.
    const next = new URLSearchParams(
      pathname === "/explore" ? searchParams.toString() : "",
    );
    const query = value.trim();
    if (query) next.set("q", query);
    else next.delete("q");
    next.delete("page");

    const rest = next.toString();
    router.push(rest ? `/explore?${rest}` : "/explore");
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={`flex w-full gap-2 ${className}`}
    >
      <label className={`input grow ${large ? "input-lg" : ""}`}>
        <Search size={large ? 20 : 16} className="opacity-50" />
        <input
          type="search"
          className="grow"
          placeholder={placeholder}
          aria-label="Search products"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {value && (
          <button
            type="button"
            className="btn btn-ghost btn-xs btn-circle"
            aria-label="Clear search"
            onClick={() => setValue("")}
          >
            <X size={14} />
          </button>
        )}
      </label>
      <button
        type="submit"
        className={`btn btn-primary ${large ? "btn-lg" : ""}`}
      >
        Search
      </button>
    </form>
  );
}
