-- One review per delivered order line; productId is copied from the line so a product's reviews need no join.
CREATE TABLE "OrderReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
    "comment" TEXT CHECK ("comment" IS NULL OR length(trim("comment")) BETWEEN 1 AND 1000),
    "createdAt" DATETIME NOT NULL,
    CONSTRAINT "OrderReview_orderId_variantId_fkey" FOREIGN KEY ("orderId", "variantId") REFERENCES "OrderLine" ("orderId", "variantId") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "OrderReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CatalogProduct" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "OrderReview_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "OrderReview_productId_createdAt_idx" ON "OrderReview"("productId", "createdAt");
CREATE UNIQUE INDEX "OrderReview_orderId_variantId_key" ON "OrderReview"("orderId", "variantId");
