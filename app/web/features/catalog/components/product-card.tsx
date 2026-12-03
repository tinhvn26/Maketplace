import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductSummary } from "../api";
import { formatPriceFrom } from "@/shared/lib/money";

const gridColumns = {
  5: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
} as const;

const imageSizes = {
  5: "(min-width: 1024px) 200px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw",
  6: "(min-width: 1024px) 170px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw",
} as const;

export type GridColumns = keyof typeof gridColumns;

export function ProductCard({ product, columns = 6, priority = false }: { product: ProductSummary; columns?: GridColumns; priority?: boolean }) {
  const image = product.coverImage;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex w-full flex-col overflow-hidden rounded border border-zinc-200 bg-white transition-colors duration-150 hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
    >
      <div className="relative aspect-square bg-zinc-50">
        {image ? (
          <Image
            src={image.thumbnailUrl ?? image.url}
            alt={image.alt || product.name}
            fill
            sizes={imageSizes[columns]}
            priority={priority}
            className="object-cover"
          />
        ) : (
          <ImageOff aria-hidden className="absolute inset-0 m-auto size-8 text-zinc-300" strokeWidth={1.75} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5 text-zinc-800">{product.name}</h3>
        <p className="mt-auto text-base font-semibold text-brand tabular-nums">{formatPriceFrom(product.priceFromAmount)}</p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products, columns = 6, priorityCount = 0 }: { products: ProductSummary[]; columns?: GridColumns; priorityCount?: number }) {
  return (
    <ul className={`grid gap-2 sm:gap-2.5 ${gridColumns[columns]}`}>
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          <ProductCard product={product} columns={columns} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

/** Same footprint as ProductGrid so the page does not jump when results arrive. */
export function ProductGridSkeleton({ count, columns = 6 }: { count: number; columns?: GridColumns }) {
  return (
    <ul aria-hidden className={`grid gap-2 sm:gap-2.5 ${gridColumns[columns]}`}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="overflow-hidden rounded border border-zinc-200 bg-white">
          <div className="aspect-square animate-pulse bg-zinc-100 motion-reduce:animate-none" />
          <div className="space-y-2 p-2">
            <div className="h-4 rounded bg-zinc-100" />
            <div className="h-4 w-2/3 rounded bg-zinc-100" />
            <div className="h-5 w-1/2 rounded bg-zinc-100" />
          </div>
        </li>
      ))}
    </ul>
  );
}
