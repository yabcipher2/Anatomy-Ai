-- ============================================
-- Stage 2 Migration: Add Anatomy Learning Library Models
-- Date: 2026-11-20
-- Status: pgvector functionality DEFERRED
-- ============================================
-- 
-- DEFERRED: Semantic Search with pgvector
-- The 'knowledgeVector' column (vector type) has been REMOVED from this migration
-- to support PostgreSQL 13 without pgvector extension installed.
-- 
-- pgvector will be added in a future migration when:
-- 1. AI Tutor module is implemented
-- 2. Semantic search/RAG architecture is integrated
-- 3. pgvector extension can be installed
-- 
-- To add pgvector later:
-- 1. CREATE EXTENSION IF NOT EXISTS vector;
-- 2. ALTER TABLE assets_3d ADD COLUMN knowledgeVector vector;
-- 3. Create HNSW index on knowledgeVector for similarity search
-- 
-- Current MVP uses basic PostgreSQL full-text search and simple keyword matching.
-- ============================================

-- CreateEnum for new types
CREATE TYPE "ScaleLevel" AS ENUM ('WHOLE_BODY', 'BODY_SYSTEM', 'ORGAN', 'STRUCTURE', 'TISSUE', 'CELL', 'ORGANELLE');
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "QualityLevel" AS ENUM ('ULTRA', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL');
CREATE TYPE "AssetType" AS ENUM ('MODEL_3D', 'ANIMATION_3D', 'TEXTURE', 'LOTTIE', 'IMAGE', 'VIDEO', 'DIAGRAM');
CREATE TYPE "AnimationType" AS ENUM ('LOOP', 'SEQUENCE', 'INTERACTIVE', 'PROCEDURAL');

-- Alter User table to add Stage 2 fields
ALTER TABLE "users" ADD COLUMN "preferredQuality" "QualityLevel" NOT NULL DEFAULT 'MEDIUM';

-- Alter AnatomyTopic table to change description/content to Json and add new fields
ALTER TABLE "anatomy_topics" 
  ALTER COLUMN "description" TYPE jsonb USING CASE WHEN "description" IS NULL THEN NULL ELSE jsonb_build_object('en', "description") END,
  ALTER COLUMN "content" TYPE jsonb USING CASE WHEN "content" IS NULL THEN NULL ELSE jsonb_build_object('en', "content") END,
  ADD COLUMN "structureId" TEXT,
  ADD COLUMN "has3DContent" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "hasAnimation" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "recommendedScaleLevel" "ScaleLevel",
  ADD COLUMN "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN "reviewedBy" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "publishedAt" TIMESTAMP(3);

-- Create AnatomicalStructure table
CREATE TABLE "anatomical_structures" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "scientificName" TEXT,
    "commonName" TEXT,
    "systemId" TEXT,
    "parentId" TEXT,
    "scaleLevel" "ScaleLevel" NOT NULL DEFAULT 'STRUCTURE',
    "description" jsonb,
    "function" jsonb,
    "clinicalRelevance" jsonb,
    "defaultColor" TEXT NOT NULL DEFAULT '#808080',
    "opacity" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "isInteractive" BOOLEAN NOT NULL DEFAULT true,
    "isSelectable" BOOLEAN NOT NULL DEFAULT true,
    "hasLabels" BOOLEAN NOT NULL DEFAULT true,
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "scientificSource" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anatomical_structures_pkey" PRIMARY KEY ("id")
);

-- Create Asset3D table
CREATE TABLE "assets_3d" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "assetType" "AssetType" NOT NULL,
    "fileFormat" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "storageProvider" TEXT NOT NULL DEFAULT 'local',
    "fileSize" INTEGER NOT NULL,
    "fileSizeFormatted" TEXT,
    "thumbnailUrl" TEXT,
    "previewUrl" TEXT,
    "polygonCount" INTEGER,
    "vertexCount" INTEGER,
    "textureResolution" TEXT,
    "hasAnimations" BOOLEAN NOT NULL DEFAULT false,
    "animationCount" INTEGER NOT NULL DEFAULT 0,
    "qualityLevel" "QualityLevel" NOT NULL,
    "targetPlatform" TEXT[],
    "compressed" BOOLEAN NOT NULL DEFAULT false,
    "compressionMethod" TEXT,
    "anatomicalAccuracy" BOOLEAN NOT NULL DEFAULT true,
    "isSimplified" BOOLEAN NOT NULL DEFAULT false,
    "simplificationNote" TEXT,
    "scientificSource" TEXT,
    "version" TEXT NOT NULL DEFAULT '1.0.0',
    "isLatestVersion" BOOLEAN NOT NULL DEFAULT true,
    "previousVersionId" TEXT,
    "licenseType" TEXT,
    "licenseUrl" TEXT,
    "attribution" TEXT,
    "author" TEXT,
    "authorUrl" TEXT,
    "createdDate" TIMESTAMP(3),
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "lastAccessedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assets_3d_pkey" PRIMARY KEY ("id")
);

-- Create StructureAsset junction table
CREATE TABLE "structure_assets" (
    "id" TEXT NOT NULL,
    "structureId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "assetRole" TEXT NOT NULL DEFAULT 'primary',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "structure_assets_pkey" PRIMARY KEY ("id")
);

-- Create SystemAsset junction table
CREATE TABLE "system_assets" (
    "id" TEXT NOT NULL,
    "systemId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "assetRole" TEXT NOT NULL DEFAULT 'system_view',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_assets_pkey" PRIMARY KEY ("id")
);

-- Create TopicAsset junction table
CREATE TABLE "topic_assets" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "assetRole" TEXT NOT NULL DEFAULT 'educational',
    "caption" jsonb,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "topic_assets_pkey" PRIMARY KEY ("id")
);

-- Create Animation table
CREATE TABLE "animations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" jsonb,
    "animationType" "AnimationType" NOT NULL,
    "duration" DOUBLE PRECISION NOT NULL,
    "fps" INTEGER NOT NULL DEFAULT 60,
    "autoPlay" BOOLEAN NOT NULL DEFAULT false,
    "loop" BOOLEAN NOT NULL DEFAULT true,
    "defaultSpeed" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "educationalNotes" jsonb,
    "keyFrameNotes" jsonb,
    "structureId" TEXT,
    "topicId" TEXT,
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "scientificSource" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "animations_pkey" PRIMARY KEY ("id")
);

-- Create AnimationAsset junction table
CREATE TABLE "animation_assets" (
    "id" TEXT NOT NULL,
    "animationId" TEXT NOT NULL,
    "assetId" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "animation_assets_pkey" PRIMARY KEY ("id")
);

-- Create CameraPreset table
CREATE TABLE "camera_presets" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" jsonb,
    "position" jsonb NOT NULL,
    "target" jsonb NOT NULL,
    "fov" DOUBLE PRECISION NOT NULL DEFAULT 75,
    "zoom" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "structureId" TEXT,
    "systemId" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "camera_presets_pkey" PRIMARY KEY ("id")
);

-- Create Label table
CREATE TABLE "labels" (
    "id" TEXT NOT NULL,
    "text" jsonb NOT NULL,
    "description" jsonb,
    "position" jsonb NOT NULL,
    "anchorPoint" jsonb,
    "fontSize" INTEGER NOT NULL DEFAULT 14,
    "color" TEXT NOT NULL DEFAULT '#FFFFFF',
    "backgroundColor" TEXT NOT NULL DEFAULT '#000000',
    "showLine" BOOLEAN NOT NULL DEFAULT true,
    "structureId" TEXT NOT NULL,
    "assetVersionId" TEXT,
    "assetVersion" TEXT,
    "needsMigration" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "labels_pkey" PRIMARY KEY ("id")
);

-- Create ExplorationSession table
CREATE TABLE "exploration_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "durationSeconds" INTEGER,
    "structuresViewed" TEXT[],
    "scaleLevelsExplored" "ScaleLevel"[],
    "totalInteractions" INTEGER NOT NULL DEFAULT 0,
    "animationsWatched" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exploration_sessions_pkey" PRIMARY KEY ("id")
);

-- Create indexes for AnatomicalStructure
CREATE UNIQUE INDEX "anatomical_structures_slug_key" ON "anatomical_structures"("slug");
CREATE INDEX "anatomical_structures_systemId_idx" ON "anatomical_structures"("systemId");
CREATE INDEX "anatomical_structures_scaleLevel_idx" ON "anatomical_structures"("scaleLevel");
CREATE INDEX "anatomical_structures_parentId_idx" ON "anatomical_structures"("parentId");
CREATE INDEX "anatomical_structures_slug_idx" ON "anatomical_structures"("slug");
CREATE INDEX "anatomical_structures_contentStatus_idx" ON "anatomical_structures"("contentStatus");
CREATE INDEX "anatomical_structures_deletedAt_idx" ON "anatomical_structures"("deletedAt");

-- Create indexes for Asset3D
CREATE UNIQUE INDEX "assets_3d_slug_key" ON "assets_3d"("slug");
CREATE INDEX "assets_3d_assetType_idx" ON "assets_3d"("assetType");
CREATE INDEX "assets_3d_qualityLevel_idx" ON "assets_3d"("qualityLevel");
CREATE INDEX "assets_3d_contentStatus_idx" ON "assets_3d"("contentStatus");
CREATE INDEX "assets_3d_isLatestVersion_idx" ON "assets_3d"("isLatestVersion");
CREATE INDEX "assets_3d_slug_idx" ON "assets_3d"("slug");
CREATE INDEX "assets_3d_deletedAt_idx" ON "assets_3d"("deletedAt");

-- Create indexes for StructureAsset
CREATE UNIQUE INDEX "structure_assets_structureId_assetId_key" ON "structure_assets"("structureId", "assetId");
CREATE INDEX "structure_assets_structureId_idx" ON "structure_assets"("structureId");
CREATE INDEX "structure_assets_assetId_idx" ON "structure_assets"("assetId");

-- Create indexes for SystemAsset
CREATE UNIQUE INDEX "system_assets_systemId_assetId_key" ON "system_assets"("systemId", "assetId");
CREATE INDEX "system_assets_systemId_idx" ON "system_assets"("systemId");
CREATE INDEX "system_assets_assetId_idx" ON "system_assets"("assetId");

-- Create indexes for TopicAsset
CREATE UNIQUE INDEX "topic_assets_topicId_assetId_key" ON "topic_assets"("topicId", "assetId");
CREATE INDEX "topic_assets_topicId_idx" ON "topic_assets"("topicId");
CREATE INDEX "topic_assets_assetId_idx" ON "topic_assets"("assetId");

-- Create indexes for Animation
CREATE UNIQUE INDEX "animations_slug_key" ON "animations"("slug");
CREATE INDEX "animations_animationType_idx" ON "animations"("animationType");
CREATE INDEX "animations_structureId_idx" ON "animations"("structureId");
CREATE INDEX "animations_topicId_idx" ON "animations"("topicId");
CREATE INDEX "animations_slug_idx" ON "animations"("slug");
CREATE INDEX "animations_contentStatus_idx" ON "animations"("contentStatus");
CREATE INDEX "animations_deletedAt_idx" ON "animations"("deletedAt");

-- Create indexes for AnimationAsset
CREATE UNIQUE INDEX "animation_assets_animationId_assetId_key" ON "animation_assets"("animationId", "assetId");
CREATE INDEX "animation_assets_animationId_idx" ON "animation_assets"("animationId");
CREATE INDEX "animation_assets_assetId_idx" ON "animation_assets"("assetId");

-- Create indexes for CameraPreset
CREATE UNIQUE INDEX "camera_presets_slug_key" ON "camera_presets"("slug");
CREATE INDEX "camera_presets_structureId_idx" ON "camera_presets"("structureId");
CREATE INDEX "camera_presets_systemId_idx" ON "camera_presets"("systemId");
CREATE INDEX "camera_presets_slug_idx" ON "camera_presets"("slug");

-- Create indexes for Label
CREATE INDEX "labels_structureId_idx" ON "labels"("structureId");

-- Create indexes for AnatomyTopic new fields
CREATE INDEX "anatomy_topics_contentStatus_idx" ON "anatomy_topics"("contentStatus");
CREATE INDEX "anatomy_topics_structureId_idx" ON "anatomy_topics"("structureId");

-- Create indexes for ExplorationSession
CREATE INDEX "exploration_sessions_userId_idx" ON "exploration_sessions"("userId");
CREATE INDEX "exploration_sessions_startedAt_idx" ON "exploration_sessions"("startedAt");

-- Add foreign keys for AnatomicalStructure
ALTER TABLE "anatomical_structures" ADD CONSTRAINT "anatomical_structures_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "anatomy_systems"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "anatomical_structures" ADD CONSTRAINT "anatomical_structures_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "anatomical_structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign keys for Asset3D
ALTER TABLE "assets_3d" ADD CONSTRAINT "assets_3d_previousVersionId_fkey" FOREIGN KEY ("previousVersionId") REFERENCES "assets_3d"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign key for AnatomyTopic.structureId
ALTER TABLE "anatomy_topics" ADD CONSTRAINT "anatomy_topics_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "anatomical_structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign keys for StructureAsset
ALTER TABLE "structure_assets" ADD CONSTRAINT "structure_assets_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "anatomical_structures"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "structure_assets" ADD CONSTRAINT "structure_assets_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets_3d"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign keys for SystemAsset
ALTER TABLE "system_assets" ADD CONSTRAINT "system_assets_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "anatomy_systems"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "system_assets" ADD CONSTRAINT "system_assets_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets_3d"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign keys for TopicAsset
ALTER TABLE "topic_assets" ADD CONSTRAINT "topic_assets_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "topic_assets" ADD CONSTRAINT "topic_assets_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets_3d"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign keys for Animation
ALTER TABLE "animations" ADD CONSTRAINT "animations_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "anatomical_structures"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "animations" ADD CONSTRAINT "animations_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign keys for AnimationAsset
ALTER TABLE "animation_assets" ADD CONSTRAINT "animation_assets_animationId_fkey" FOREIGN KEY ("animationId") REFERENCES "animations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "animation_assets" ADD CONSTRAINT "animation_assets_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets_3d"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign keys for CameraPreset
ALTER TABLE "camera_presets" ADD CONSTRAINT "camera_presets_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "anatomical_structures"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "camera_presets" ADD CONSTRAINT "camera_presets_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "anatomy_systems"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign keys for Label
ALTER TABLE "labels" ADD CONSTRAINT "labels_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "anatomical_structures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add foreign key for ExplorationSession
ALTER TABLE "exploration_sessions" ADD CONSTRAINT "exploration_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
