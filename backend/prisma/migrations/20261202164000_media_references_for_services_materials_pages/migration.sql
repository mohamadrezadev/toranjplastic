-- Extend MediaReference to track gallery media for InjectionService, Material, and ManagedPage,
-- and backfill references for already-saved rows whose images point to /api/v1/media/public/<id>/...
-- Rollback note: drop the three new columns/indexes/FKs, restore MediaReference_owner_usage_check,
-- and recreate MediaReferenceUsage with ('PRODUCT_GALLERY', 'ARTICLE_FEATURED') after deleting non-product/article references.

ALTER TABLE "MediaReference" DROP CONSTRAINT "MediaReference_owner_usage_check";

CREATE TYPE "MediaReferenceUsage_new" AS ENUM (
  'PRODUCT_GALLERY',
  'ARTICLE_FEATURED',
  'INJECTION_SERVICE_GALLERY',
  'MATERIAL_GALLERY',
  'MANAGED_PAGE_GALLERY'
);

ALTER TABLE "MediaReference"
  ALTER COLUMN "usage" TYPE "MediaReferenceUsage_new"
  USING ("usage"::text::"MediaReferenceUsage_new");

DROP TYPE "MediaReferenceUsage";
ALTER TYPE "MediaReferenceUsage_new" RENAME TO "MediaReferenceUsage";

ALTER TABLE "MediaReference"
  ADD COLUMN "injectionServiceId" TEXT,
  ADD COLUMN "materialId" TEXT,
  ADD COLUMN "managedPageId" TEXT;

CREATE UNIQUE INDEX "MediaReference_injectionServiceId_position_key" ON "MediaReference"("injectionServiceId", "position");
CREATE UNIQUE INDEX "MediaReference_materialId_position_key" ON "MediaReference"("materialId", "position");
CREATE UNIQUE INDEX "MediaReference_managedPageId_position_key" ON "MediaReference"("managedPageId", "position");

ALTER TABLE "MediaReference"
  ADD CONSTRAINT "MediaReference_injectionServiceId_fkey"
  FOREIGN KEY ("injectionServiceId") REFERENCES "InjectionService"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MediaReference"
  ADD CONSTRAINT "MediaReference_materialId_fkey"
  FOREIGN KEY ("materialId") REFERENCES "Material"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MediaReference"
  ADD CONSTRAINT "MediaReference_managedPageId_fkey"
  FOREIGN KEY ("managedPageId") REFERENCES "ManagedPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MediaReference"
  ADD CONSTRAINT "MediaReference_owner_usage_check" CHECK (
    ("usage" = 'PRODUCT_GALLERY' AND "productId" IS NOT NULL AND "articleId" IS NULL AND "injectionServiceId" IS NULL AND "materialId" IS NULL AND "managedPageId" IS NULL AND "position" BETWEEN 0 AND 5)
    OR
    ("usage" = 'ARTICLE_FEATURED' AND "articleId" IS NOT NULL AND "productId" IS NULL AND "injectionServiceId" IS NULL AND "materialId" IS NULL AND "managedPageId" IS NULL AND "position" IS NULL)
    OR
    ("usage" = 'INJECTION_SERVICE_GALLERY' AND "injectionServiceId" IS NOT NULL AND "productId" IS NULL AND "articleId" IS NULL AND "materialId" IS NULL AND "managedPageId" IS NULL AND "position" BETWEEN 0 AND 5)
    OR
    ("usage" = 'MATERIAL_GALLERY' AND "materialId" IS NOT NULL AND "productId" IS NULL AND "articleId" IS NULL AND "injectionServiceId" IS NULL AND "managedPageId" IS NULL AND "position" BETWEEN 0 AND 5)
    OR
    ("usage" = 'MANAGED_PAGE_GALLERY' AND "managedPageId" IS NOT NULL AND "productId" IS NULL AND "articleId" IS NULL AND "injectionServiceId" IS NULL AND "materialId" IS NULL AND "position" BETWEEN 0 AND 5)
  );

-- Backfill existing InjectionService, Material, and ManagedPage media references
INSERT INTO "MediaReference" ("id", "mediaAssetId", "usage", "injectionServiceId", "position", "alt", "createdAt", "updatedAt")
SELECT
  'mr_' || substr(md5(s."id" || ':' || (elem.ord - 1)::text || ':' || ma."id"), 1, 22),
  ma."id",
  'INJECTION_SERVICE_GALLERY'::"MediaReferenceUsage",
  s."id",
  (elem.ord - 1)::integer,
  left(COALESCE(NULLIF(btrim(elem.item->>'alt'), ''), ma."defaultAlt", 'تصویر'), 300),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "InjectionService" s
CROSS JOIN LATERAL jsonb_array_elements(
  CASE WHEN jsonb_typeof(s."images") = 'array' THEN s."images" ELSE '[]'::jsonb END
) WITH ORDINALITY AS elem(item, ord)
JOIN "MediaAsset" ma
  ON ma."id" = substring(elem.item->>'url' FROM '/api/v1/media/public/([^/]+)/')
WHERE (elem.ord - 1) BETWEEN 0 AND 5
ON CONFLICT DO NOTHING;

INSERT INTO "MediaReference" ("id", "mediaAssetId", "usage", "materialId", "position", "alt", "createdAt", "updatedAt")
SELECT
  'mr_' || substr(md5(m."id" || ':' || (elem.ord - 1)::text || ':' || ma."id"), 1, 22),
  ma."id",
  'MATERIAL_GALLERY'::"MediaReferenceUsage",
  m."id",
  (elem.ord - 1)::integer,
  left(COALESCE(NULLIF(btrim(elem.item->>'alt'), ''), ma."defaultAlt", 'تصویر'), 300),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "Material" m
CROSS JOIN LATERAL jsonb_array_elements(
  CASE WHEN jsonb_typeof(m."images") = 'array' THEN m."images" ELSE '[]'::jsonb END
) WITH ORDINALITY AS elem(item, ord)
JOIN "MediaAsset" ma
  ON ma."id" = substring(elem.item->>'url' FROM '/api/v1/media/public/([^/]+)/')
WHERE (elem.ord - 1) BETWEEN 0 AND 5
ON CONFLICT DO NOTHING;

INSERT INTO "MediaReference" ("id", "mediaAssetId", "usage", "managedPageId", "position", "alt", "createdAt", "updatedAt")
SELECT
  'mr_' || substr(md5(p."id" || ':' || (elem.ord - 1)::text || ':' || ma."id"), 1, 22),
  ma."id",
  'MANAGED_PAGE_GALLERY'::"MediaReferenceUsage",
  p."id",
  (elem.ord - 1)::integer,
  left(COALESCE(NULLIF(btrim(elem.item->>'alt'), ''), ma."defaultAlt", 'تصویر'), 300),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM "ManagedPage" p
CROSS JOIN LATERAL jsonb_array_elements(
  CASE WHEN jsonb_typeof(p."images") = 'array' THEN p."images" ELSE '[]'::jsonb END
) WITH ORDINALITY AS elem(item, ord)
JOIN "MediaAsset" ma
  ON ma."id" = substring(elem.item->>'url' FROM '/api/v1/media/public/([^/]+)/')
WHERE (elem.ord - 1) BETWEEN 0 AND 5
ON CONFLICT DO NOTHING;
