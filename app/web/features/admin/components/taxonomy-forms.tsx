"use client";

import { useActionState, useId } from "react";
import type { FormState } from "@/shared/lib/form-state";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { Field, Input, buttonClass } from "@/shared/ui/ui";
import { createBrand, createCategory, updateBrand, updateCategory } from "../taxonomy-actions";
import { MAX_DEFINITIONS, type AdminBrand, type AdminCategory } from "../taxonomy";

const selectClass =
  "block min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Name and slug; an empty slug is made from the name when saving. */
function NameFields({ id, name, slug, values }: { id: string; name?: string; slug?: string; values?: Record<string, string> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Tên" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} name="name" required maxLength={100} defaultValue={values?.name ?? name} />
      </Field>
      <Field label="Đường dẫn" htmlFor={`${id}-slug`} hint="Để trống để tạo từ tên.">
        <Input id={`${id}-slug`} name="slug" maxLength={180} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={values?.slug ?? slug} />
      </Field>
    </div>
  );
}

export function CategoryForm({ category, parents, hasChildren = false }: { category?: AdminCategory; parents: AdminCategory[]; hasChildren?: boolean }) {
  const [state, action] = useActionState(category ? updateCategory : createCategory, {});
  const id = useId();
  const values = state.values;
  const parent = values?.parentId ?? category?.parentId ?? "";
  // The saved attributes plus one empty row to add another.
  const rows = [...(category?.attributeDefinitions ?? []), null].slice(0, MAX_DEFINITIONS);

  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      {category && (
        <>
          <input type="hidden" name="categoryId" value={category.id} />
          <input type="hidden" name="version" value={category.version} />
        </>
      )}
      <NameFields id={id} name={category?.name} slug={category?.slug} values={values} />
      {hasChildren ? (
        <p className="text-sm text-zinc-600">Danh mục này có danh mục con nên luôn là danh mục gốc.</p>
      ) : (
        <Field label="Thuộc danh mục" htmlFor={`${id}-parent`} hint="Sản phẩm đăng vào danh mục con; danh mục gốc dùng để nhóm.">
          {/* Keyed on the choice: a form reset does not apply a select's new defaultValue, remounting does. */}
          <select key={parent} id={`${id}-parent`} name="parentId" defaultValue={parent} className={selectClass}>
            <option value="">Không có (danh mục gốc)</option>
            {parents
              .filter((item) => item.id !== category?.id)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
          </select>
        </Field>
      )}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-zinc-700">Thuộc tính phân loại</legend>
        <p className="text-xs text-zinc-500">
          Mã viết thường không dấu (size, color, material…), giá trị cách nhau bằng dấu phẩy. Để trống cả hàng để bỏ thuộc tính. Thêm thuộc tính bắt buộc khi danh mục đã có sản phẩm sẽ bị từ chối nếu sản phẩm đó thiếu thuộc tính.
        </p>
        {rows.map((definition, index) => (
          <div key={`${category?.version}-${index}`} className="grid gap-2 sm:grid-cols-[9rem_1fr_auto] sm:items-center">
            <Input
              name={`def.key.${index}`}
              aria-label={`Mã thuộc tính ${index + 1}`}
              placeholder="size"
              maxLength={40}
              defaultValue={values?.[`def.key.${index}`] ?? definition?.key ?? ""}
            />
            <Input
              name={`def.values.${index}`}
              aria-label={`Giá trị của thuộc tính ${index + 1}`}
              placeholder="S, M, L, XL"
              defaultValue={values?.[`def.values.${index}`] ?? definition?.values.join(", ") ?? ""}
            />
            <label className="flex items-center gap-2 text-sm text-zinc-700">
              <input
                type="checkbox"
                name={`def.required.${index}`}
                defaultChecked={values ? values[`def.required.${index}`] === "on" : (definition?.required ?? false)}
                className="size-4 accent-brand"
              />
              Bắt buộc
            </label>
          </div>
        ))}
      </fieldset>
      <SubmitButton className="w-full sm:w-auto">{category ? "Lưu danh mục" : "Thêm danh mục"}</SubmitButton>
    </form>
  );
}

export function BrandForm({ brand }: { brand?: AdminBrand }) {
  const [state, action] = useActionState(brand ? updateBrand : createBrand, {});
  const id = useId();
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      {brand && (
        <>
          <input type="hidden" name="brandId" value={brand.id} />
          <input type="hidden" name="version" value={brand.version} />
        </>
      )}
      <NameFields id={id} name={brand?.name} slug={brand?.slug} values={state.values} />
      <SubmitButton className="w-full sm:w-auto">{brand ? "Lưu thương hiệu" : "Thêm thương hiệu"}</SubmitButton>
    </form>
  );
}

/** A delete button that asks first; the API refuses while anything still uses the item. */
export function DeleteForm({
  action: remove,
  idField,
  id,
  version,
  question,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  idField: string;
  id: string;
  version: number;
  question: string;
}) {
  const [state, action] = useActionState(remove, {});
  return (
    <form action={action} className="space-y-2">
      <FormMessage state={state} />
      <input type="hidden" name={idField} value={id} />
      <input type="hidden" name="version" value={version} />
      <button
        type="submit"
        onClick={(event) => {
          if (!window.confirm(question)) event.preventDefault();
        }}
        className={buttonClass("outline", "min-h-9 text-red-700 hover:bg-red-50")}
      >
        Xoá
      </button>
    </form>
  );
}
