"use client";

import { useActionState, useId, useState } from "react";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { Field, Input } from "@/shared/ui/ui";
import { createShop, updateShop } from "../actions";
import { slugify, type SellerShop } from "../seller";

/** Creates a shop, or edits `shop` when given. The slug follows the name until the seller edits it. */
export function ShopForm({ shop }: { shop?: SellerShop }) {
  const [state, action] = useActionState(shop ? updateShop : createShop, {});
  const [name, setName] = useState(shop?.name ?? "");
  const [slug, setSlug] = useState<string | null>(shop ? shop.slug : null);
  // Next keeps the previous page mounted (hidden), so both shop forms can be in the document at once.
  const id = useId();

  return (
    <form action={action} className="space-y-4">
      <FormMessage state={state} />
      {shop && (
        <>
          <input type="hidden" name="shopId" value={shop.id} />
          <input type="hidden" name="version" value={shop.version} />
        </>
      )}
      <Field label="Tên shop" htmlFor={`${id}-name`}>
        <Input id={`${id}-name`} name="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field label="Đường dẫn" htmlFor={`${id}-slug`} hint="Chữ thường không dấu, chữ số và dấu gạch ngang. Dùng để nhận diện shop.">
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
      <SubmitButton className="w-full sm:w-auto">{shop ? "Lưu thay đổi" : "Mở shop"}</SubmitButton>
    </form>
  );
}
