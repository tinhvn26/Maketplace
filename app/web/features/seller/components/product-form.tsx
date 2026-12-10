"use client";

import { useActionState, useId, useState } from "react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { Field, Input } from "@/shared/ui/ui";
import { createProduct, updateProductDetails } from "../product-actions";
import type { CategoryGroup, SellerProduct } from "../products";
import { slugify } from "../seller";
import { TargetFields, type ProductTarget } from "./target-fields";

const selectClass =
  "block min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Creates a product in `shopId`, or edits the working copy `product` at `target`. */
export function ProductForm({
  shopId,
  categories,
  brands,
  product,
  target,
}: {
  shopId: string;
  categories: CategoryGroup[];
  brands: { id: string; name: string }[];
  product?: SellerProduct;
  target?: ProductTarget;
}) {
  const [state, action] = useActionState(product ? updateProductDetails : createProduct, {});
  const [name, setName] = useState(product?.name ?? "");
  // A new product's slug follows its name until the seller types one; an existing slug stays put.
  const [slug, setSlug] = useState<string | null>(product ? product.slug : null);
  const id = useId();
  // Selects are keyed on these: a form reset does not apply a select's new defaultValue, remounting does.
  const category = state.values?.categoryId ?? product?.categoryId ?? "";
  const brand = state.values?.brandId ?? product?.brandId ?? "";

  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      {target ? <TargetFields target={target} /> : <input type="hidden" name="shopId" value={shopId} />}
      <Field label="Tên sản phẩm" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} name="name" required maxLength={160} value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label="Đường dẫn" htmlFor={`${id}-slug`} hint="Phần cuối của link sản phẩm: chữ thường không dấu, chữ số và dấu gạch ngang.">
        <Input
          id={`${id}-slug`}
          name="slug"
          required
          maxLength={180}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          value={slug ?? slugify(name)}
          onChange={(event) => setSlug(event.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Danh mục" htmlFor={`${id}-category`}>
          <select key={category} id={`${id}-category`} name="categoryId" required defaultValue={category} className={selectClass}>
            <option value="" disabled>
              Chọn danh mục
            </option>
            {categories.map((group, index) =>
              group.label ? (
                <optgroup key={group.label} label={group.label}>
                  {group.options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </optgroup>
              ) : (
                group.options.map((option) => (
                  <option key={`${index}-${option.id}`} value={option.id}>
                    {option.name}
                  </option>
                ))
              ),
            )}
          </select>
        </Field>
        <Field label="Thương hiệu" htmlFor={`${id}-brand`}>
          <select key={brand} id={`${id}-brand`} name="brandId" defaultValue={brand} className={selectClass}>
            <option value="">Không có</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Mô tả" htmlFor={`${id}-description`}>
        <textarea
          id={`${id}-description`}
          name="description"
          rows={6}
          maxLength={5000}
          defaultValue={state.values?.description ?? product?.description ?? ""}
          className="block w-full rounded-md border border-zinc-300 px-3 py-2 text-base focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none"
        />
      </Field>
      <SubmitButton className="w-full sm:w-auto">{product ? "Lưu thông tin" : "Tạo sản phẩm"}</SubmitButton>
    </form>
  );
}
