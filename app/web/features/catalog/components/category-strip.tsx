import Link from "next/link";
import { getCategoryTree, type CategoryNode } from "../api";
import { CategoryIcon } from "./category-icon";

// Products sit in sub-categories, so links go there; a root is a link only when it has none.
const href = (category: CategoryNode) => `/search?category=${category.id}`;

/** Phones and tablets: one row that scrolls sideways, so it stays short. */
export async function CategoryStrip() {
  const tree = await getCategoryTree();
  const categories = tree.flatMap((root) => (root.children.length ? root.children : [root]));
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="categories-heading" className="rounded border border-zinc-200 bg-white lg:hidden">
      <h2 id="categories-heading" className="border-b border-zinc-200 px-4 py-3 text-sm font-semibold tracking-wide text-zinc-600 uppercase">
        Danh mục
      </h2>
      <ul className="flex snap-x overflow-x-auto [scrollbar-width:thin]">
        {categories.map((category) => (
          <li key={category.id} className="w-22 shrink-0 snap-start">
            <Link
              href={href(category)}
              className="flex h-full flex-col items-center gap-2 px-1 py-3 text-center text-xs text-zinc-700 transition-colors duration-150 hover:bg-zinc-50 hover:text-brand motion-reduce:transition-none"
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

/** Large screens: the whole tree in a sidebar, roots as group headings. */
export async function CategoryMenu() {
  const tree = await getCategoryTree();
  if (tree.length === 0) return null;

  return (
    <nav aria-labelledby="category-menu-heading" className="sticky top-4 hidden max-h-[calc(100dvh-2rem)] overflow-y-auto rounded border border-zinc-200 bg-white py-2 lg:block">
      <h2 id="category-menu-heading" className="px-4 pt-1 pb-2 text-sm font-semibold text-zinc-900">
        Danh mục
      </h2>
      {tree.map((root) =>
        root.children.length ? (
          <div key={root.id} className="border-t border-zinc-100 py-1">
            <h3 className="px-4 pt-2 pb-1 text-xs font-semibold tracking-wide text-zinc-500 uppercase">{root.name}</h3>
            <ul>
              {root.children.map((child) => (
                <MenuLink key={child.id} category={child} />
              ))}
            </ul>
          </div>
        ) : (
          <ul key={root.id} className="border-t border-zinc-100 py-1">
            <MenuLink category={root} />
          </ul>
        ),
      )}
    </nav>
  );
}

function MenuLink({ category }: { category: CategoryNode }) {
  return (
    <li>
      <Link
        href={href(category)}
        className="flex min-h-10 items-center gap-3 px-4 py-1 text-sm text-zinc-700 transition-colors duration-150 hover:bg-zinc-50 hover:text-brand motion-reduce:transition-none"
      >
        <CategoryIcon slug={category.slug} name={category.name} compact />
        {category.name}
      </Link>
    </li>
  );
}
