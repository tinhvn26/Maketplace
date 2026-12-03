import Link from "next/link";
import { getCategoryTree } from "../api";
import { CategoryIcon } from "./category-icon";

/** Home page strip of categories. The roots are few, so it lists their sub-categories, which shoppers pick from. */
export async function CategoryStrip() {
  const tree = await getCategoryTree();
  const categories = tree.flatMap((root) => (root.children.length ? root.children : [root]));
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="categories-heading" className="rounded border border-zinc-200 bg-white">
      <h2 id="categories-heading" className="border-b border-zinc-200 px-4 py-3 text-sm font-semibold tracking-wide text-zinc-600 uppercase">
        Danh mục
      </h2>
      <ul className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/search?category=${category.id}`}
              className="flex h-full flex-col items-center gap-2 px-2 py-4 text-center text-sm text-zinc-700 transition-colors duration-150 hover:bg-zinc-50 hover:text-brand motion-reduce:transition-none"
            >
              <CategoryIcon slug={category.slug} name={category.name} />
              <span className="leading-tight">{category.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
