-- Order lines keep a picture of what was bought, like the rest of the line snapshot.
ALTER TABLE "OrderLine" ADD COLUMN "imageUrl" TEXT CHECK ("imageUrl" IS NULL OR length("imageUrl") BETWEEN 1 AND 2048);

-- Existing lines: the variant's first image, else the product's, preferring thumbnails.
-- These are today's images; what the product showed at checkout was never stored.
UPDATE "OrderLine"
SET "imageUrl" = (
  SELECT COALESCE(
    json_extract(v."images", '$[0].thumbnailUrl'),
    json_extract(v."images", '$[0].url'),
    json_extract(p."images", '$[0].thumbnailUrl'),
    json_extract(p."images", '$[0].url')
  )
  FROM "CatalogVariant" AS v
  JOIN "CatalogProduct" AS p ON p."id" = v."productId"
  WHERE v."id" = "OrderLine"."variantId"
);
