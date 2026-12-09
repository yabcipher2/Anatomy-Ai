-- Additive localization columns for AnatomyTopic.
-- `title` stays the canonical English record; `description` keeps its existing
-- per-locale JSON shape and only gains new keys. `contentStatus`, `publishedAt`
-- and every relation are untouched, so translating a DRAFT topic cannot publish
-- it.
ALTER TABLE "anatomy_topics"
  ADD COLUMN "localizedTitles" JSONB,
  ADD COLUMN "translationReview" JSONB;
