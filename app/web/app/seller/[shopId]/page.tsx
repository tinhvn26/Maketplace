import { redirect } from "next/navigation";
import { Suspense } from "react";

async function ToOrders({ params }: PageProps<"/seller/[shopId]">): Promise<never> {
  redirect(`/seller/${(await params).shopId}/orders`);
}

export default function SellerShopPage(props: PageProps<"/seller/[shopId]">) {
  return (
    <Suspense fallback={null}>
      <ToOrders {...props} />
    </Suspense>
  );
}
