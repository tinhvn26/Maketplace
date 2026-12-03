import Link from "next/link";
import { buttonClass } from "@/shared/ui/ui";
import { attributeLabel } from "../attributes";
import type { AttributeDefinition, Brand, CategoryNode } from "../api";
import { searchHref, type SearchState } from "../search-params";

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-zinc-200 py-4 first:border-t-0 first:pt-0">
      <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-600 uppercase">{legend}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

function Choice({ name, value, label, checked, id }: { name: string; value: string; label: string; checked: boolean; id: string }) {
  return (
    <label htmlFor={id} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm text-zinc-700 hover:text-zinc-900">
      <input id={id} type="radio" name={name} value={value} defaultChecked={checked} className="size-4 accent-brand" />
      {label}
    </label>
  );
}

/**
 * A plain GET form, so filtering works without JavaScript. `idPrefix` keeps ids unique because the form
 * renders twice: inline on large screens and inside the mobile drawer.
 */
export function Filters({
  state,
  tree,
  brands,
  definitions,
  idPrefix,
}: {
  state: SearchState;
  tree: CategoryNode[];
  brands: Brand[];
  definitions: AttributeDefinition[];
  idPrefix: string;
}) {
  const id = (suffix: string) => `${idPrefix}-${suffix}`;
  return (
    <form action="/search" method="get">
      {state.q && <input type="hidden" name="q" value={state.q} />}
      {state.sort !== "newest" && <input type="hidden" name="sort" value={state.sort} />}

      <Group legend="Danh mục">
        <Choice id={id("cat-all")} name="category" value="" label="Tất cả" checked={!state.category} />
        {tree.map((root) => (
          <div key={root.id} className="pt-1">
            <p className="text-sm font-medium text-zinc-900">{root.name}</p>
            <div className="pl-3">
              {root.children.map((child) => (
                <Choice key={child.id} id={id(`cat-${child.id}`)} name="category" value={child.id} label={child.name} checked={state.category === child.id} />
              ))}
            </div>
          </div>
        ))}
      </Group>

      {definitions.map((definition) => (
        <Group key={definition.key} legend={attributeLabel(definition.key)}>
          <Choice id={id(`attr-${definition.key}-all`)} name={`attr.${definition.key}`} value="" label="Tất cả" checked={!state.attrs[definition.key]} />
          {definition.values.map((value) => (
            <Choice
              key={value}
              id={id(`attr-${definition.key}-${value}`)}
              name={`attr.${definition.key}`}
              value={value}
              label={value}
              checked={state.attrs[definition.key] === value}
            />
          ))}
        </Group>
      ))}

      {brands.length > 0 && (
        <Group legend="Thương hiệu">
          <Choice id={id("brand-all")} name="brand" value="" label="Tất cả" checked={!state.brand} />
          {brands.map((brand) => (
            <Choice key={brand.id} id={id(`brand-${brand.id}`)} name="brand" value={brand.id} label={brand.name} checked={state.brand === brand.id} />
          ))}
        </Group>
      )}

      <Group legend="Khoảng giá (₫)">
        <div className="flex items-center gap-2">
          <label htmlFor={id("min")} className="sr-only">
            Giá từ
          </label>
          <input
            id={id("min")}
            name="min"
            type="number"
            inputMode="numeric"
            min={0}
            max={2147483647}
            step={1000}
            placeholder="Từ"
            defaultValue={state.min}
            className="min-h-10 w-full min-w-0 rounded border border-zinc-300 px-2 text-sm tabular-nums focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
          <span aria-hidden className="text-zinc-400">
            –
          </span>
          <label htmlFor={id("max")} className="sr-only">
            Giá đến
          </label>
          <input
            id={id("max")}
            name="max"
            type="number"
            inputMode="numeric"
            min={0}
            max={2147483647}
            step={1000}
            placeholder="Đến"
            defaultValue={state.max}
            className="min-h-10 w-full min-w-0 rounded border border-zinc-300 px-2 text-sm tabular-nums focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </Group>

      <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4">
        <button type="submit" className={buttonClass("primary", "w-full")}>
          Áp dụng
        </button>
        <Link href={searchHref({ sort: "newest", page: 1, attrs: {}, q: state.q }, {})} className="py-2 text-center text-sm text-brand hover:underline">
          Xoá bộ lọc
        </Link>
      </div>
    </form>
  );
}
