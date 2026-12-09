-- Additive localization columns for AnatomySystem.
-- `name` and `description` stay the canonical English record; these columns hold
-- draft translations per locale and never replace the English values.
ALTER TABLE "anatomy_systems"
  ADD COLUMN "localizedNames" JSONB,
  ADD COLUMN "localizedDescriptions" JSONB,
  ADD COLUMN "translationReview" JSONB;
