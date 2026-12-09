-- CreateEnum
CREATE TYPE "VideoProvider" AS ENUM ('FILE', 'HLS', 'YOUTUBE', 'VIMEO');

-- CreateTable
CREATE TABLE "video_lessons" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "description" JSONB,
    "learningObjectives" JSONB,
    "captions" JSONB,
    "provider" "VideoProvider" NOT NULL DEFAULT 'FILE',
    "videoUrl" TEXT NOT NULL,
    "providerVideoId" TEXT,
    "thumbnailUrl" TEXT,
    "durationSeconds" INTEGER NOT NULL DEFAULT 0,
    "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'BEGINNER',
    "systemId" TEXT NOT NULL,
    "topicId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "contentStatus" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "archivedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "video_lessons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "video_lesson_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "positionSeconds" INTEGER NOT NULL DEFAULT 0,
    "watchedSeconds" INTEGER NOT NULL DEFAULT 0,
    "completionStatus" "CompletionStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "lastWatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "video_lesson_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "video_lessons_slug_key" ON "video_lessons"("slug");

-- CreateIndex
CREATE INDEX "video_lessons_systemId_idx" ON "video_lessons"("systemId");

-- CreateIndex
CREATE INDEX "video_lessons_topicId_idx" ON "video_lessons"("topicId");

-- CreateIndex
CREATE INDEX "video_lessons_difficulty_idx" ON "video_lessons"("difficulty");

-- CreateIndex
CREATE INDEX "video_lessons_contentStatus_idx" ON "video_lessons"("contentStatus");

-- CreateIndex
CREATE INDEX "video_lessons_archivedAt_idx" ON "video_lessons"("archivedAt");

-- CreateIndex
CREATE INDEX "video_lesson_progress_userId_idx" ON "video_lesson_progress"("userId");

-- CreateIndex
CREATE INDEX "video_lesson_progress_lessonId_idx" ON "video_lesson_progress"("lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "video_lesson_progress_userId_lessonId_key" ON "video_lesson_progress"("userId", "lessonId");

-- AddForeignKey
ALTER TABLE "video_lessons" ADD CONSTRAINT "video_lessons_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "anatomy_systems"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_lessons" ADD CONSTRAINT "video_lessons_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_lesson_progress" ADD CONSTRAINT "video_lesson_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "video_lesson_progress" ADD CONSTRAINT "video_lesson_progress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "video_lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

