import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults, SearchResultsSkeleton } from "@/features/catalog/components/search-results";

export const metadata: Metadata = { title: "Tìm kiếm" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:py-6">
      <Suspense fallback={<SearchResultsSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
