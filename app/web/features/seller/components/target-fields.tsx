/** The ids and versions a product form was rendered with; the action sends them back so stale edits fail with 409. */
export interface ProductTarget {
  shopId: string;
  productId: string;
  version: number;
  /** Present only while a proposal is open. */
  revisionVersion?: number;
}

export function TargetFields({ target }: { target: ProductTarget }) {
  return (
    <>
      <input type="hidden" name="shopId" value={target.shopId} />
      <input type="hidden" name="productId" value={target.productId} />
      <input type="hidden" name="version" value={target.version} />
      <input type="hidden" name="revisionVersion" value={target.revisionVersion ?? ""} />
    </>
  );
}
