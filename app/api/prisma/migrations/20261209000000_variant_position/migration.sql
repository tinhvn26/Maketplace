-- Variants keep the order the seller added them in; ids are random UUIDs.
ALTER TABLE "CatalogVariant" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0 CHECK ("position" >= 0);

-- Existing rows: number them per product in insertion (rowid) order.
UPDATE "CatalogVariant"
SET "position" = (
  SELECT COUNT(*)
  FROM "CatalogVariant" AS "earlier"
  WHERE "earlier"."productId" = "CatalogVariant"."productId"
    AND "earlier".rowid < "CatalogVariant".rowid
);
