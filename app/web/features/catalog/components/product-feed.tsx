import { browseProducts } from "../api";
import { LoadMore } from "./load-more";
import { ProductGrid } from "./product-card";

/** "Gợi ý hôm nay": newest products, with "Xem thêm" loading the next cursor page. Five columns: the category menu takes the rest. */
export async function ProductFeed() {
  const firstPage = await browseProducts();
  return (
    <section aria-labelledby="feed-heading">
      <h2 id="feed-heading" className="mb-3 border-b-2 border-brand bg-white px-4 py-3 text-center text-sm font-semibold tracking-wide text-brand uppercase">
        Gợi ý hôm nay
      </h2>
      {firstPage.items.length === 0 ? (
        <p className="rounded border border-zinc-200 bg-white px-4 py-10 text-center text-sm text-zinc-600">Chưa có sản phẩm nào được bày bán.</p>
      ) : (
        <>
          <ProductGrid products={firstPage.items} columns={5} priorityCount={5} />
          <LoadMore initialCursor={firstPage.hasNext ? firstPage.nextCursor : null} columns={5} />
        </>
      )}
    </section>
  );
}
