import Link from "next/link";
import { SearchX } from "lucide-react";
import { FilterDrawer } from "./filter-drawer";
import { Pagination } from "@/shared/ui/pagination";
import { ProductGrid, ProductGridSkeleton } from "./product-card";
import { flattenCategories, getBrands, getCategoryTree, searchProducts } from "../api";
import { parseSearch, searchHref, toProductsQuery, type SearchState, type Sort } from "../search-params";
import { Filters } from "./search-filters";

const PAGE_SIZE = 20;

const sortLabels: Record<Sort, string> = {
  newest: "Mới nhất",
  "price-asc": "Giá thấp đến cao",
  "price-desc": "Giá cao đến thấp",
  "name-asc": "Tên A–Z",
};

export async function SearchResults({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const parsed = parseSearch(await searchParams);
  const [tree, brands] = await Promise.all([getCategoryTree(), getBrands()]);
  const category = flattenCategories(tree).find((node) => node.id === parsed.category);
  const definitions = category?.attributeDefinitions ?? [];
  // Keep only attribute filters the chosen category defines, so a stale one cannot empty the results.
  const state: SearchState = {
    ...parsed,
    category: category?.id,
    attrs: Object.fromEntries(
      Object.entries(parsed.attrs).filter(([key, value]) => definitions.some((d) => d.key === key && d.values.includes(value))),
    ),
  };
  const results = await searchProducts(toProductsQuery(state, PAGE_SIZE));
  const pages = Math.ceil(results.total / PAGE_SIZE);
  const activeFilters = [state.category, state.brand, state.min, state.max].filter((v) => v !== undefined).length + Object.keys(state.attrs).length;
  const filterProps = { state, tree, brands, definitions };

  return (
    <div className="flex gap-5">
      <aside aria-label="Bộ lọc" className="hidden w-56 shrink-0 self-start rounded border border-zinc-200 bg-white p-4 lg:block">
        <Filters {...filterProps} idPrefix="side" />
      </aside>

      <section aria-labelledby="results-heading" className="min-w-0 flex-1">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h1 id="results-heading" className="text-base text-zinc-700">
            {state.q ? (
              <>
                <span className="font-semibold text-zinc-900 tabular-nums">{results.total}</span> kết quả cho “<span className="font-semibold text-zinc-900">{state.q}</span>”
              </>
            ) : (
              <>
                {category ? <span className="font-semibold text-zinc-900">{category.name}</span> : "Tất cả sản phẩm"}
                <span className="text-zinc-500 tabular-nums"> · {results.total} sản phẩm</span>
              </>
            )}
          </h1>
          <FilterDrawer activeCount={activeFilters}>
            <Filters {...filterProps} idPrefix="drawer" />
          </FilterDrawer>
        </div>

        <nav aria-label="Sắp xếp" className="mb-3 flex items-center gap-2 overflow-x-auto rounded bg-zinc-200/70 px-3 py-2 text-sm">
          <span className="shrink-0 text-zinc-600">Sắp xếp theo</span>
          {(Object.keys(sortLabels) as Sort[]).map((sort) => (
            <Link
              key={sort}
              href={searchHref(state, { sort })}
              aria-current={state.sort === sort ? "true" : undefined}
              className={`shrink-0 rounded px-3 py-1.5 transition-colors duration-150 motion-reduce:transition-none ${
                state.sort === sort ? "bg-brand text-white" : "bg-white text-zinc-800 hover:text-brand"
              }`}
            >
              {sortLabels[sort]}
            </Link>
          ))}
        </nav>

        {results.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-14 text-center">
            <SearchX aria-hidden className="size-10 text-zinc-300" strokeWidth={1.75} />
            <p className="font-medium text-zinc-800">Không tìm thấy sản phẩm phù hợp</p>
            <p className="text-sm text-zinc-600">Thử từ khoá khác hoặc bỏ bớt bộ lọc.</p>
            <Link href={searchHref({ sort: "newest", page: 1, attrs: {}, q: state.q }, {})} className="text-sm font-medium text-brand hover:underline">
              Xoá bộ lọc
            </Link>
          </div>
        ) : (
          <>
            <ProductGrid products={results.items} columns={5} priorityCount={5} />
            <Pagination page={state.page} pages={pages} href={(page) => searchHref(state, { page })} />
          </>
        )}
      </section>
    </div>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div className="flex gap-5" aria-busy="true">
      <div className="hidden h-96 w-56 shrink-0 rounded border border-zinc-200 bg-white lg:block" />
      <div className="min-w-0 flex-1">
        <div className="mb-3 h-6 w-48 rounded bg-zinc-200" />
        <div className="mb-3 h-11 rounded bg-zinc-200/70" />
        <ProductGridSkeleton count={10} columns={5} />
      </div>
    </div>
  );
}
