import { Stars } from "@/shared/ui/stars";
import { getProductReviews } from "../api";

const formatDate = (value: string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "short" }).format(new Date(value));

export async function ProductReviews({ productId }: { productId: string }) {
  const page = await getProductReviews(productId);
  if (!page) return null;

  return (
    <section aria-labelledby="reviews-heading" className="rounded border border-zinc-200 bg-white p-4 sm:p-5">
      <h2 id="reviews-heading" className="mb-3 rounded bg-zinc-50 px-3 py-2 text-sm font-semibold tracking-wide text-zinc-700 uppercase">
        Đánh giá sản phẩm
      </h2>
      {page.average === null ? (
        <p className="text-sm text-zinc-600">Chưa có đánh giá nào. Đánh giá được mở sau khi đơn hàng giao thành công.</p>
      ) : (
        <>
          <div className="mb-2 flex items-center gap-3 rounded border border-brand/20 bg-brand-soft px-4 py-3">
            <p className="text-brand">
              <span className="text-3xl font-semibold tabular-nums">{page.average.toLocaleString("vi-VN")}</span>
              <span className="text-sm"> trên 5</span>
            </p>
            <Stars rating={page.average} className="size-5" />
            <p className="text-sm text-zinc-600">{page.total} đánh giá</p>
          </div>
          <ul className="divide-y divide-zinc-100">
            {page.items.map((review) => (
              <li key={review.id} className="py-3 text-sm">
                <p className="font-medium text-zinc-900">{review.reviewer}</p>
                <Stars rating={review.rating} className="size-3.5" />
                <p className="text-xs text-zinc-500">
                  {formatDate(review.createdAt)} · Phân loại: {review.variantName}
                </p>
                {review.comment && <p className="mt-1.5 whitespace-pre-line text-zinc-800">{review.comment}</p>}
              </li>
            ))}
          </ul>
          {page.total > page.items.length && <p className="pt-2 text-sm text-zinc-500">Đang hiện {page.items.length} đánh giá mới nhất.</p>}
        </>
      )}
    </section>
  );
}
