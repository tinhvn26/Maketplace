"use client";

import { useState, useTransition } from "react";
import { ProductGrid, type GridColumns } from "./product-card";
import { buttonClass } from "@/shared/ui/ui";
import type { ProductSummary } from "../api";
import { loadMoreProducts } from "../actions";

export function LoadMore({ initialCursor, columns }: { initialCursor: string | null; columns: GridColumns }) {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [cursor, setCursor] = useState(initialCursor);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function load() {
    if (!cursor) return;
    setFailed(false);
    startTransition(async () => {
      try {
        const page = await loadMoreProducts(cursor);
        setProducts((current) => [...current, ...page.items]);
        setCursor(page.hasNext ? page.nextCursor : null);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <>
      {products.length > 0 && (
        <div className="mt-2 sm:mt-2.5">
          <ProductGrid products={products} columns={columns} />
        </div>
      )}
      {cursor && (
        <div className="mt-5 flex flex-col items-center gap-2">
          {failed && (
            <p role="alert" className="text-sm text-red-700">
              Không tải được, thử lại.
            </p>
          )}
          <button type="button" onClick={load} disabled={pending} aria-busy={pending} className={buttonClass("outline", "w-60")}>
            {pending ? "Đang tải…" : "Xem thêm"}
          </button>
        </div>
      )}
    </>
  );
}
