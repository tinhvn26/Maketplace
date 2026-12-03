"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

/** Keeps the current keyword in the header box on /search. */
export function SearchBox() {
  const q = useSearchParams().get("q") ?? "";
  return <SearchForm key={q} defaultValue={q} />;
}

export function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form role="search" action="/search" className="flex w-full">
      <label htmlFor="site-search" className="sr-only">
        Tìm kiếm sản phẩm
      </label>
      <input
        id="site-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        maxLength={100}
        placeholder="Tìm sản phẩm"
        className="min-h-11 w-full min-w-0 rounded-l-md bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      />
      <button
        type="submit"
        aria-label="Tìm kiếm"
        className="flex min-h-11 items-center justify-center rounded-r-md bg-brand-dark px-4 text-white transition-colors duration-150 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
      >
        <Search aria-hidden className="size-5" strokeWidth={1.75} />
      </button>
    </form>
  );
}
