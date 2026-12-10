"use client";

import { useActionState, useId } from "react";
import type { AttributeDefinition } from "@/features/catalog/api";
import { attributeLabel } from "@/features/catalog/attributes";
import { formatVnd } from "@/shared/lib/money";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { Field, Input } from "@/shared/ui/ui";
import { addVariant, updateVariant } from "../product-actions";
import type { SellerVariant } from "../products";
import { TargetFields, type ProductTarget } from "./target-fields";

const selectClass =
  "block min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

/** Adds a variant, or edits `variant`. Attribute choices come from the category's definitions. */
function VariantForm({ target, definitions, variant }: { target: ProductTarget; definitions: AttributeDefinition[]; variant?: SellerVariant }) {
  const [state, action] = useActionState(variant ? updateVariant : addVariant, {});
  const id = useId();
  const value = (key: string, fallback: string) => state.values?.[key] ?? fallback;

  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <TargetFields target={target} />
      {variant && <input type="hidden" name="variantId" value={variant.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        {!variant && (
          <Field label="SKU" htmlFor={`${id}-sku`} hint="Mã quản lý riêng của bạn, không đổi được sau khi tạo.">
            <Input id={`${id}-sku`} name="sku" required maxLength={64} defaultValue={value("sku", "")} className="uppercase" />
          </Field>
        )}
        <Field label="Tên phân loại" htmlFor={`${id}-name`} hint="Người mua thấy tên này, ví dụ “Đen / M”.">
          <Input id={`${id}-name`} name="name" required maxLength={120} defaultValue={value("name", variant?.name ?? "")} />
        </Field>
        <Field label="Giá (₫)" htmlFor={`${id}-price`}>
          <Input id={`${id}-price`} name="price" required inputMode="numeric" defaultValue={value("price", variant ? String(variant.priceAmount) : "")} />
        </Field>
        {definitions.map((definition) => {
          const chosen = value(`attr.${definition.key}`, variant?.attributes[definition.key] ?? "");
          return (
            <Field key={definition.key} label={attributeLabel(definition.key)} htmlFor={`${id}-${definition.key}`}>
              {/* Keyed on the choice: a form reset does not apply a select's new defaultValue, remounting does. */}
              <select
                key={chosen}
                id={`${id}-${definition.key}`}
                name={`attr.${definition.key}`}
                required={definition.required}
                defaultValue={chosen}
                className={selectClass}
              >
                <option value="">{definition.required ? "Chọn" : "Không có"}</option>
                {definition.values.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          );
        })}
      </div>
      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" name="isActive" defaultChecked={variant ? variant.isActive : true} className="size-4 accent-brand" />
        Đang bán
      </label>
      <SubmitButton className="w-full sm:w-auto">{variant ? "Lưu phân loại" : "Thêm phân loại"}</SubmitButton>
    </form>
  );
}

export function VariantEditor({
  target,
  variants,
  definitions,
  locked,
}: {
  target: ProductTarget;
  variants: SellerVariant[];
  definitions: AttributeDefinition[];
  locked: boolean;
}) {
  return (
    <div className="space-y-4">
      {variants.length === 0 ? (
        <p className="text-sm text-zinc-600">Chưa có phân loại. Cần ít nhất một phân loại đang bán, có giá, mới gửi duyệt được.</p>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded border border-zinc-200">
          {variants.map((variant) => {
            const attributes = Object.entries(variant.attributes).map(([key, value]) => `${attributeLabel(key)}: ${value}`);
            return (
              <li key={variant.id} className="px-3 py-3 text-sm">
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1 basis-52">
                      <span className="block font-medium text-zinc-900">{variant.name}</span>
                      <span className="block text-xs text-zinc-500">
                        {variant.sku}
                        {attributes.length > 0 && ` · ${attributes.join(" · ")}`}
                      </span>
                    </span>
                    <span className="text-zinc-900 tabular-nums">{formatVnd(variant.priceAmount)}</span>
                    <span className={variant.isActive ? "text-green-700" : "text-zinc-500"}>{variant.isActive ? "Đang bán" : "Đã tắt"}</span>
                    {!locked && <span className="text-brand group-open:hidden">Sửa</span>}
                  </summary>
                  {!locked && (
                    <div className="mt-3 border-t border-zinc-100 pt-3">
                      <VariantForm target={target} definitions={definitions} variant={variant} />
                    </div>
                  )}
                </details>
              </li>
            );
          })}
        </ul>
      )}
      {!locked && (
        <div className="border-t border-zinc-100 pt-4">
          <h3 className="mb-3 text-sm font-semibold text-zinc-900">Thêm phân loại</h3>
          <VariantForm target={target} definitions={definitions} />
        </div>
      )}
    </div>
  );
}
