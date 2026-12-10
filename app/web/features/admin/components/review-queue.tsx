import Image from "next/image";
import Link from "next/link";
import { ClipboardCheck, ExternalLink } from "lucide-react";
import { flattenCategories, getBrands, getCategoryTree, getShop } from "@/features/catalog/api";
import { attributeLabel } from "@/features/catalog/attributes";
import { formatDateTime } from "@/features/orders/components/order-parts";
import { formatVnd } from "@/shared/lib/money";
import { getAdminProduct, listReviews } from "../api";
import { adminErrorMessage, proposalChanges, REVIEW_STATUSES, REVIEW_STATUS_LABEL, type CatalogReview } from "../reviews";
import { ReviewDecision } from "./review-decision";

const LIMIT = 20;

export async function ReviewQueue({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const status = REVIEW_STATUSES.find((value) => value === params.status) ?? "PENDING";
  const [result, tree, brands] = await Promise.all([listReviews(status, LIMIT), getCategoryTree(), getBrands()]);
  const reviews = result.ok ? result.data : [];
  const categories = new Map(flattenCategories(tree).map((category) => [category.id, category.name]));
  const categoryName = (id: string) => categories.get(id) ?? "Danh mục đã xoá";
  // Live products only matter while deciding: a pending edit is checked against what is on sale.
  const [live, shops] = await Promise.all([
    Promise.all(reviews.map((review) => (status === "PENDING" ? getAdminProduct(review.productId) : null))),
    Promise.all([...new Set(reviews.map((review) => review.snapshot.shopId))].map((id) => getShop(id))),
  ]);
  const shopName = new Map(shops.filter((shop) => shop !== null).map((shop) => [shop.id, shop.name]));

  return (
    <div className="space-y-3">
      <h1 className="text-lg font-semibold text-zinc-900">Duyệt sản phẩm</h1>
      <nav aria-label="Lọc theo kết quả" className="flex overflow-x-auto rounded border border-zinc-200 bg-white">
        {REVIEW_STATUSES.map((value) => (
          <Link
            key={value}
            href={value === "PENDING" ? "/admin/reviews" : `/admin/reviews?status=${value}`}
            aria-current={value === status ? "page" : undefined}
            className={`shrink-0 grow border-b-2 px-4 py-3 text-center text-sm whitespace-nowrap ${
              value === status ? "border-brand font-medium text-brand" : "border-transparent text-zinc-700 hover:text-brand"
            }`}
          >
            {REVIEW_STATUS_LABEL[value]}
          </Link>
        ))}
      </nav>

      {!result.ok ? (
        <p role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {adminErrorMessage(result)}
        </p>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-14 text-center">
          <ClipboardCheck aria-hidden className="size-10 text-zinc-300" strokeWidth={1.75} />
          <p className="text-sm text-zinc-600">{status === "PENDING" ? "Không có sản phẩm nào chờ duyệt." : "Chưa có yêu cầu nào."}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((review, index) => (
            <ReviewCard
              key={review.id}
              review={review}
              live={live[index]}
              shopName={shopName.get(review.snapshot.shopId) ?? "Shop đang bị khoá"}
              categoryName={categoryName}
              brandName={brands.find((brand) => brand.id === review.snapshot.brandId)?.name ?? null}
            />
          ))}
        </ul>
      )}
      {result.ok && reviews.length === LIMIT && <p className="text-center text-sm text-zinc-500">Đang hiện {LIMIT} yêu cầu mới nhất.</p>}
    </div>
  );
}

function ReviewCard({
  review,
  live,
  shopName,
  categoryName,
  brandName,
}: {
  review: CatalogReview;
  live: CatalogReview["snapshot"] | null;
  shopName: string;
  categoryName: (id: string) => string;
  brandName: string | null;
}) {
  const proposal = review.snapshot;
  const onSale = live?.status === "PUBLISHED";
  const changes = onSale ? proposalChanges(live, proposal, categoryName) : [];

  return (
    <li className="rounded border border-zinc-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3 text-sm">
        <p className="text-zinc-600">
          <span className="font-semibold text-zinc-900">{shopName}</span> · {formatDateTime(review.updatedAt)}
        </p>
        {review.status === "PENDING" && (
          <span className={`rounded px-2 py-0.5 text-xs font-medium ring-1 ${onSale ? "bg-sky-50 text-sky-800 ring-sky-200" : "bg-amber-50 text-amber-800 ring-amber-200"}`}>
            {onSale ? "Sửa sản phẩm đang bán" : "Sản phẩm mới"}
          </span>
        )}
      </div>

      <div className="space-y-4 px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-semibold text-zinc-900">{proposal.name}</h2>
            <p className="text-sm text-zinc-600">
              {categoryName(proposal.categoryId)}
              {brandName && ` · ${brandName}`} · /{proposal.slug}
            </p>
          </div>
          {onSale && (
            <Link href={`/products/${live.slug}`} className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
              Bản đang bán
              <ExternalLink aria-hidden className="size-4" strokeWidth={1.75} />
            </Link>
          )}
        </div>

        {onSale && (
          <div className="rounded bg-sky-50 px-3 py-2 text-sm text-sky-900">
            <p className="font-medium">Thay đổi so với bản đang bán</p>
            {changes.length ? (
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-1">Không đổi nội dung (gửi lại bản đang bán).</p>
            )}
          </div>
        )}

        {proposal.images.length > 0 ? (
          <ul className="flex gap-2 overflow-x-auto">
            {proposal.images.map((image, index) => (
              <li key={`${image.url}-${index}`} className="relative size-20 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-50">
                <Image src={image.thumbnailUrl ?? image.url} alt={`Ảnh ${index + 1} của ${proposal.name}`} fill sizes="80px" className="object-cover" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-amber-800">Sản phẩm không có ảnh.</p>
        )}

        <ul className="divide-y divide-zinc-100 rounded border border-zinc-200 text-sm">
          {proposal.variants.map((variant) => (
            <li key={variant.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2">
              <span className="min-w-0 flex-1 basis-48">
                <span className="block text-zinc-900">{variant.name}</span>
                <span className="block text-xs text-zinc-500">
                  {variant.sku}
                  {Object.entries(variant.attributes).map(([key, value]) => ` · ${attributeLabel(key)}: ${value}`)}
                </span>
              </span>
              <span className="tabular-nums">{formatVnd(variant.priceAmount)}</span>
              <span className={variant.isActive ? "text-green-700" : "text-zinc-500"}>{variant.isActive ? "Đang bán" : "Đã tắt"}</span>
            </li>
          ))}
        </ul>

        <details className="text-sm">
          <summary className="cursor-pointer text-brand">Xem mô tả</summary>
          <p className="mt-2 whitespace-pre-line text-zinc-700">{proposal.description || "Không có mô tả."}</p>
        </details>
      </div>

      <div className="border-t border-zinc-100 px-4 py-3">
        {review.status === "PENDING" ? (
          <ReviewDecision reviewId={review.id} version={review.version} />
        ) : (
          <p className="text-sm text-zinc-600">
            {review.reviewedBy ? REVIEW_STATUS_LABEL[review.status] : "Hệ thống huỷ vì sản phẩm được lưu trực tiếp"} lúc {formatDateTime(review.updatedAt)}
            {review.reviewedBy && review.note && <> · Ghi chú: {review.note}</>}
          </p>
        )}
      </div>
    </li>
  );
}

export function ReviewQueueSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      <div className="h-7 w-40 rounded bg-zinc-200/60" />
      <div className="h-12 rounded border border-zinc-200 bg-white" />
      <div className="h-80 rounded border border-zinc-200 bg-white" />
    </div>
  );
}
