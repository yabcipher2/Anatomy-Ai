-- Provenance and rights metadata for imported third-party videos.
-- Additive only: existing rows keep their data and default to UNVERIFIED / no download.
ALTER TABLE "video_lessons"
  ADD COLUMN "sourceChannel" TEXT,
  ADD COLUMN "sourceLicense" TEXT NOT NULL DEFAULT 'UNVERIFIED',
  ADD COLUMN "allowDownload" BOOLEAN NOT NULL DEFAULT false;
