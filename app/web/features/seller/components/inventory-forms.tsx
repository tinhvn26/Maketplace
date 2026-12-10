"use client";

import { useActionState, useId } from "react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { Field, Input } from "@/shared/ui/ui";
import type { Warehouse } from "../inventory";
import { adjustStock, createWarehouse, receiveStock, setWarehouseActive } from "../stock-actions";

const selectClass =
  "block min-h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none";

export function WarehouseList({ shopId, warehouses }: { shopId: string; warehouses: Warehouse[] }) {
  const [state, action] = useActionState(setWarehouseActive, {});
  return (
    <div className="space-y-3">
      <FormMessage state={state} />
      <ul className="divide-y divide-zinc-100 rounded border border-zinc-200">
        {warehouses.map((warehouse) => (
          <li key={warehouse.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3 text-sm">
            <span className="min-w-0 flex-1 basis-48">
              <span className="block font-medium text-zinc-900">{warehouse.name}</span>
              <span className="block text-xs text-zinc-500">
                Mã {warehouse.code} · Ưu tiên {warehouse.priority}
              </span>
            </span>
            <span className={warehouse.isActive ? "text-green-700" : "text-zinc-500"}>{warehouse.isActive ? "Đang dùng" : "Đã tắt"}</span>
            <form action={action}>
              <input type="hidden" name="shopId" value={shopId} />
              <input type="hidden" name="warehouseId" value={warehouse.id} />
              <input type="hidden" name="version" value={warehouse.version} />
              <input type="hidden" name="isActive" value={String(!warehouse.isActive)} />
              <SubmitButton tone="outline" className="min-h-9">
                {warehouse.isActive ? "Tắt kho" : "Bật kho"}
              </SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WarehouseForm({ shopId }: { shopId: string }) {
  const [state, action] = useActionState(createWarehouse, {});
  const id = useId();
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <input type="hidden" name="shopId" value={shopId} />
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <Field label="Tên kho" htmlFor={`${id}-name`}>
          <Input id={`${id}-name`} name="name" required maxLength={100} placeholder="Kho Hà Nội" defaultValue={state.values?.name} />
        </Field>
        <Field label="Mã kho" htmlFor={`${id}-code`}>
          <Input id={`${id}-code`} name="code" required maxLength={32} pattern="[A-Za-z0-9][A-Za-z0-9_\-]*" placeholder="HN01" defaultValue={state.values?.code} />
        </Field>
        <Field label="Ưu tiên" htmlFor={`${id}-priority`} hint="Nhỏ hơn được lấy hàng trước.">
          <Input id={`${id}-priority`} name="priority" type="number" min={0} max={1000} placeholder="100" defaultValue={state.values?.priority} />
        </Field>
      </div>
      <SubmitButton className="w-full sm:w-auto">Thêm kho</SubmitButton>
    </form>
  );
}

export function ReceiveForm({
  shopId,
  warehouses,
  variants,
}: {
  shopId: string;
  warehouses: Warehouse[];
  variants: { label: string; options: { id: string; name: string }[] }[];
}) {
  const [state, action] = useActionState(receiveStock, {});
  const id = useId();
  // Selects are keyed on their choice: a form reset does not apply a select's new defaultValue, remounting does.
  const warehouse = state.values?.warehouseId ?? warehouses[0]?.id ?? "";
  const variant = state.values?.variantId ?? "";
  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      <input type="hidden" name="shopId" value={shopId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kho" htmlFor={`${id}-warehouse`}>
          <select key={warehouse} id={`${id}-warehouse`} name="warehouseId" required defaultValue={warehouse} className={selectClass}>
            {warehouses.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.code})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Phân loại" htmlFor={`${id}-variant`}>
          <select key={variant} id={`${id}-variant`} name="variantId" required defaultValue={variant} className={selectClass}>
            <option value="" disabled>
              Chọn phân loại
            </option>
            {variants.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
        <Field label="Số lượng" htmlFor={`${id}-quantity`}>
          <Input id={`${id}-quantity`} name="quantity" type="number" required min={1} max={1_000_000_000} defaultValue={state.values?.quantity} />
        </Field>
        <Field label="Lý do" htmlFor={`${id}-reason`}>
          <Input id={`${id}-reason`} name="reason" required maxLength={200} defaultValue={state.values?.reason ?? "Nhập hàng"} />
        </Field>
      </div>
      <SubmitButton className="w-full sm:w-auto">Nhập kho</SubmitButton>
    </form>
  );
}

export function AdjustForm({ shopId, warehouseId, variantId, version }: { shopId: string; warehouseId: string; variantId: string; version: number }) {
  const [state, action] = useActionState(adjustStock, {});
  const id = useId();
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <input type="hidden" name="shopId" value={shopId} />
      <input type="hidden" name="warehouseId" value={warehouseId} />
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="version" value={version} />
      <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
        <Field label="Tăng/giảm" htmlFor={`${id}-quantity`} hint="Ví dụ 5 hoặc -2.">
          <Input id={`${id}-quantity`} name="quantity" type="number" required defaultValue={state.values?.quantity} />
        </Field>
        <Field label="Lý do" htmlFor={`${id}-reason`}>
          <Input id={`${id}-reason`} name="reason" required maxLength={200} placeholder="Kiểm kê, hàng lỗi…" defaultValue={state.values?.reason} />
        </Field>
      </div>
      <SubmitButton tone="outline" className="w-full sm:w-auto">
        Lưu điều chỉnh
      </SubmitButton>
    </form>
  );
}
