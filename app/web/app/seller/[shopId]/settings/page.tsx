import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Card } from "@/shared/ui/ui";
import { getMyShop } from "@/features/seller/api";
import { ShopForm } from "@/features/seller/components/shop-form";

export const metadata: Metadata = { title: "Cài đặt shop" };

export default function ShopSettingsPage(props: PageProps<"/seller/[shopId]/settings">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-72 rounded-lg bg-white shadow-sm" />}>
      <ShopSettings {...props} />
    </Suspense>
  );
}

async function ShopSettings({ params }: PageProps<"/seller/[shopId]/settings">) {
  const shop = await getMyShop((await params).shopId);
  if (!shop) notFound();
  return (
    <Card
      title="Cài đặt shop"
      description={
        <>
          Tên shop hiện trên trang sản phẩm và{" "}
          <Link href={`/shops/${shop.id}`} className="text-brand hover:underline">
            trang shop
          </Link>
          .
        </>
      }
    >
      <ShopForm shop={shop} />
    </Card>
  );
}
