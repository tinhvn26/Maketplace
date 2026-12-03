import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Page numbers around the current one, with the first and last always reachable. */
function pageWindow(page: number, pages: number): (number | "…")[] {
  const wanted = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i > 0 && n - sorted[i - 1] > 1 ? ["…" as const, n] : [n]));
}

const item = "inline-flex min-h-10 min-w-10 items-center justify-center rounded px-2 text-sm tabular-nums";

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-6 flex justify-center">
      <ul className="flex items-center gap-1">
        <li>
          {page > 1 ? (
            <Link href={href(page - 1)} className={`${item} text-zinc-700 hover:bg-white`} aria-label="Trang trước">
              <ChevronLeft aria-hidden className="size-5" strokeWidth={1.75} />
            </Link>
          ) : (
            <span className={`${item} text-zinc-300`} aria-hidden>
              <ChevronLeft className="size-5" strokeWidth={1.75} />
            </span>
          )}
        </li>
        {pageWindow(page, pages).map((n, i) =>
          n === "…" ? (
            <li key={`gap-${i}`} className={`${item} text-zinc-500`} aria-hidden>
              …
            </li>
          ) : (
            <li key={n}>
              <Link
                href={href(n)}
                aria-current={n === page ? "page" : undefined}
                className={`${item} ${n === page ? "bg-brand font-semibold text-white" : "text-zinc-700 hover:bg-white"}`}
              >
                {n}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < pages ? (
            <Link href={href(page + 1)} className={`${item} text-zinc-700 hover:bg-white`} aria-label="Trang sau">
              <ChevronRight aria-hidden className="size-5" strokeWidth={1.75} />
            </Link>
          ) : (
            <span className={`${item} text-zinc-300`} aria-hidden>
              <ChevronRight className="size-5" strokeWidth={1.75} />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
