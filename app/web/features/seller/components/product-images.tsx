"use client";

import Image from "next/image";
import { useActionState } from "react";
import type { ProductImage } from "@/features/catalog/api";
import { FormMessage, SubmitButton } from "@/shared/ui/form";
import { arrangeProductImage, uploadProductImage } from "../product-actions";
import { IMAGE_TYPES, MAX_IMAGES } from "../products";
import { TargetFields, type ProductTarget } from "./target-fields";

export function ProductImages({ target, images, locked }: { target: ProductTarget; images: ProductImage[]; locked: boolean }) {
  const [arranged, arrange] = useActionState(arrangeProductImage, {});
  const [uploaded, upload] = useActionState(uploadProductImage, {});

  return (
    <div className="space-y-4">
      <FormMessage state={arranged} />
      {images.length === 0 ? (
        <p className="text-sm text-zinc-600">Chưa có ảnh. Sản phẩm có ảnh rõ nét được duyệt nhanh hơn.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {images.map((image, index) => (
            <li key={`${image.url}-${index}`} className="space-y-2">
              <div className="relative aspect-square overflow-hidden rounded border border-zinc-200 bg-zinc-50">
                <Image src={image.thumbnailUrl ?? image.url} alt={`Ảnh ${index + 1}`} fill sizes="200px" className="object-cover" />
                {index === 0 && <span className="absolute top-1 left-1 rounded bg-brand px-1.5 py-0.5 text-xs font-medium text-white">Ảnh bìa</span>}
              </div>
              {!locked && (
                <form action={arrange} className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  <TargetFields target={target} />
                  <input type="hidden" name="index" value={index} />
                  {index > 0 && (
                    <button type="submit" name="op" value="cover" className="text-brand hover:underline">
                      Làm ảnh bìa
                    </button>
                  )}
                  <button type="submit" name="op" value="remove" className="text-zinc-600 hover:text-red-700 hover:underline">
                    Bỏ ảnh
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
      {!locked && images.length < MAX_IMAGES && (
        <form action={upload} className="space-y-3 border-t border-zinc-100 pt-4">
          <FormMessage state={uploaded} />
          <TargetFields target={target} />
          <label className="block text-sm font-medium text-zinc-700">
            Thêm ảnh
            <input
              type="file"
              name="image"
              required
              accept={IMAGE_TYPES.join(",")}
              className="mt-1.5 block w-full text-sm text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:font-medium file:text-brand"
            />
          </label>
          <p className="text-xs text-zinc-500">PNG, JPEG hoặc WebP, tối đa 5 MB. Ảnh đầu tiên là ảnh bìa. Tối đa {MAX_IMAGES} ảnh.</p>
          <SubmitButton className="w-full sm:w-auto">Tải ảnh lên</SubmitButton>
        </form>
      )}
    </div>
  );
}
