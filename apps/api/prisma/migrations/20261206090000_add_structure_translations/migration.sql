-- Localized anatomical structure content.
-- Additive only: existing English columns (`name`, `commonName`) and the
-- existing localized prose JSON columns (`description`, `function`,
-- `clinicalRelevance`) keep every row and every value. These two nullable
-- columns add localized display names and per-locale review state.
ALTER TABLE "anatomical_structures"
  ADD COLUMN "localizedNames" JSONB,
  ADD COLUMN "translationReview" JSONB;
