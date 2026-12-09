"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleCheck, Minus, Plus, ShoppingCart } from "lucide-react";
import { buttonClass } from "@/shared/ui/ui";
import { attributeLabel } from "../attributes";
import { useCart } from "@/features/cart/store";
import type { AttributeDefinition, ProductImage, PublicProduct } from "../api";
import { formatVnd } from "@/shared/lib/money";
import { optionStates, resolveSelection } from "../variants";

/** Pre-select attributes that have a single value: there is nothing to choose. */
function initialSelection(product: PublicProduct): Record<string, string> {
  const groups = optionStates(product.variants, {}, null);
  return Object.fromEntries(groups.filter((group) => group.values.length === 1).map((group) => [group.key, group.values[0].value]));
}

function priceRange(product: PublicProduct): string {
  const prices = product.variants.map((variant) => variant.priceAmount);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatVnd(min) : `${formatVnd(min)} – ${formatVnd(max)}`;
}

export function ProductDetail({
  product,
  brandName,
  shopName,
  definitions,
  inStock,
}: {
  product: PublicProduct;
  brandName: string | null;
  shopName: string | null;
  /** The category's attribute definitions, for option order. */
  definitions: AttributeDefinition[];
  /** null while availability is still loading. */
  inStock: Record<string, boolean> | null;
}) {
  const cart = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [selected, setSelected] = useState(() => initialSelection(product));
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);

  const variant = resolveSelection(product.variants, selected);
  const groups = optionStates(product.variants, selected, inStock, definitions);
  const soldOut = variant !== null && inStock?.[variant.id] === false;
  const images: ProductImage[] = [...(variant?.images ?? []), ...product.images];
  const image = images[Math.min(imageIndex, images.length - 1)];
  const canBuy = variant !== null && !soldOut && inStock !== null;

  function choose(key: string, value: string) {
    setSelected((current) => {
      const next = { ...current };
      if (next[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });
    setImageIndex(0);
  }

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(timer);
  }, [added]);

  function purchase(mode: "add" | "buy") {
    if (!variant || !canBuy) return;
    cart.add({
      variantId: variant.id,
      quantity,
      unitPriceAmount: variant.priceAmount,
      productSlug: product.slug,
      productName: product.name,
      variantName: variant.name,
      imageUrl: images[0]?.thumbnailUrl ?? images[0]?.url ?? null,
      shopId: product.shopId,
      shopName,
    });
    if (mode === "buy") router.push("/checkout");
    else setAdded(true);
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <div className="relative aspect-square overflow-hidden rounded bg-zinc-50">
          {image && <Image src={image.url} alt={image.alt || product.name} fill priority sizes="(min-width: 1152px) 450px, (min-width: 768px) 40vw, 100vw" className="object-cover" />}
        </div>
        {images.length > 1 && (
          <ul className="mt-2 grid grid-cols-5 gap-2">
            {images.map((item, index) => (
              <li key={`${item.url}-${index}`}>
                <button
                  type="button"
                  onClick={() => setImageIndex(index)}
                  aria-label={`Xem ảnh ${index + 1}`}
                  aria-pressed={index === imageIndex}
                  className={`relative block aspect-square w-full overflow-hidden rounded border-2 bg-zinc-50 ${index === imageIndex ? "border-brand" : "border-transparent hover:border-zinc-300"}`}
                >
                  <Image src={item.thumbnailUrl ?? item.url} alt="" fill sizes="90px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="min-w-0">
        <h1 className="text-xl leading-snug font-semibold text-zinc-900 sm:text-2xl">{product.name}</h1>
        {brandName && (
          <p className="mt-2 text-sm text-zinc-600">
            Thương hiệu: <span className="text-zinc-900">{brandName}</span>
          </p>
        )}

        <p className="mt-4 rounded bg-zinc-50 px-4 py-3 text-xl font-semibold text-brand tabular-nums lg:text-3xl" aria-live="polite">
          {variant ? formatVnd(variant.priceAmount) : priceRange(product)}
        </p>

        <div className="mt-5 space-y-4">
          {groups.map((group) => (
            <div key={group.key} role="radiogroup" aria-labelledby={`attr-${group.key}`} className="grid gap-2 sm:grid-cols-[6rem_1fr] sm:items-start">
              <span id={`attr-${group.key}`} className="pt-2 text-sm text-zinc-600">
                {attributeLabel(group.key)}
              </span>
              <div className="flex flex-wrap gap-2">
                {group.values.map((option) => {
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={option.selected}
                      aria-disabled={option.state === "impossible"}
                      disabled={option.state === "impossible"}
                      title={option.state === "soldout" ? "Hết hàng" : option.state === "impossible" ? "Không có lựa chọn này" : undefined}
                      onClick={() => choose(group.key, option.value)}
                      className={`min-h-10 min-w-12 rounded border px-3 text-sm transition-colors duration-150 disabled:cursor-not-allowed motion-reduce:transition-none ${optionClass(option.selected, option.state)}`}
                    >
                      {option.value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="grid gap-2 sm:grid-cols-[6rem_1fr] sm:items-center">
            <span id="quantity-label" className="text-sm text-zinc-600">
              Số lượng
            </span>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded border border-zinc-300" role="group" aria-labelledby="quantity-label">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Giảm số lượng"
                  className="flex size-10 items-center justify-center text-zinc-700 hover:bg-zinc-50 disabled:text-zinc-300"
                >
                  <Minus aria-hidden className="size-4" strokeWidth={1.75} />
                </button>
                <input
                  aria-label="Số lượng"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(event) => {
                    const value = Number(event.target.value.replace(/\D/g, ""));
                    setQuantity(Math.min(999, Math.max(1, value || 1)));
                  }}
                  className="h-10 w-14 border-x border-zinc-300 text-center tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(999, q + 1))}
                  disabled={quantity >= 999}
                  aria-label="Tăng số lượng"
                  className="flex size-10 items-center justify-center text-zinc-700 hover:bg-zinc-50 disabled:text-zinc-300"
                >
                  <Plus aria-hidden className="size-4" strokeWidth={1.75} />
                </button>
              </div>
              <StockLabel loading={inStock === null} chosen={variant !== null} soldOut={soldOut} />
            </div>
          </div>
        </div>

        {/* Phones: pinned to the bottom of the screen, messages above the buttons. globals.css keeps the footer clear of it. */}
        <div
          data-buy-bar
          className="fixed inset-x-0 bottom-0 z-30 flex flex-col gap-2 border-t border-zinc-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgb(0_0_0/0.06)] md:static md:z-auto md:mt-6 md:gap-0 md:border-0 md:p-0 md:shadow-none"
        >
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => purchase("add")}
              disabled={!canBuy}
              className={buttonClass("soft", "flex-1 gap-2 md:flex-none")}
            >
              <ShoppingCart aria-hidden className="size-5" strokeWidth={1.75} />
              Thêm vào giỏ
            </button>
            <button type="button" onClick={() => purchase("buy")} disabled={!canBuy} className={buttonClass("primary", "flex-1 md:min-w-36 md:flex-none")}>
              Mua ngay
            </button>
          </div>
          <p role="status" className={`flex items-center gap-1.5 text-sm text-green-700 max-md:order-first md:mt-2 ${added ? "" : "invisible max-md:hidden"}`}>
            <CircleCheck aria-hidden className="size-4" strokeWidth={1.75} />
            {added ? "Đã thêm vào giỏ hàng" : ""}
          </p>
          {!variant && (
            <p className="text-sm text-zinc-500 max-md:order-first">
              Chọn {groups.filter((g) => !selected[g.key]).map((g) => attributeLabel(g.key).toLowerCase()).join(", ")} để mua.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** One class set per state so no two colour utilities compete. */
function optionClass(selected: boolean, state: "available" | "soldout" | "impossible"): string {
  if (state === "impossible") return "border-zinc-200 bg-zinc-50 text-zinc-400 line-through";
  if (selected) return `border-brand bg-brand-soft text-brand ${state === "soldout" ? "line-through" : ""}`;
  if (state === "soldout") return "border-zinc-300 bg-white text-zinc-400 line-through hover:border-zinc-400";
  return "border-zinc-300 bg-white text-zinc-800 hover:border-brand hover:text-brand";
}

function StockLabel({ loading, chosen, soldOut }: { loading: boolean; chosen: boolean; soldOut: boolean }) {
  if (loading) return <span className="text-sm text-zinc-500">Đang kiểm tra tồn kho…</span>;
  if (!chosen) return null;
  return soldOut ? <span className="text-sm font-medium text-red-700">Hết hàng</span> : <span className="text-sm text-green-700">Còn hàng</span>;
}
