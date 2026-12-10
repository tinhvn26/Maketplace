import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewQueue, ReviewQueueSkeleton } from "@/features/admin/components/review-queue";

export const metadata: Metadata = { title: "Duyệt sản phẩm" };

export default function AdminReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  return (
    <Suspense fallback={<ReviewQueueSkeleton />}>
      <ReviewQueue searchParams={searchParams} />
    </Suspense>
  );
}
