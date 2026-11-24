-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('STUDENT', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "DifficultyLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "CompletionStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'STUDENT',
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "profileImage" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anatomy_systems" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "iconName" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anatomy_systems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anatomy_topics" (
    "id" TEXT NOT NULL,
    "systemId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT,
    "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'BEGINNER',
    "imageUrl" TEXT,
    "videoUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anatomy_topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_progress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "completionStatus" "CompletionStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "progressPercentage" INTEGER NOT NULL DEFAULT 0,
    "lastAccessedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "learning_progress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE UNIQUE INDEX "anatomy_systems_name_key" ON "anatomy_systems"("name");

-- CreateIndex
CREATE UNIQUE INDEX "anatomy_systems_slug_key" ON "anatomy_systems"("slug");

-- CreateIndex
CREATE INDEX "anatomy_systems_slug_idx" ON "anatomy_systems"("slug");

-- CreateIndex
CREATE INDEX "anatomy_systems_isActive_idx" ON "anatomy_systems"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "anatomy_topics_slug_key" ON "anatomy_topics"("slug");

-- CreateIndex
CREATE INDEX "anatomy_topics_systemId_idx" ON "anatomy_topics"("systemId");

-- CreateIndex
CREATE INDEX "anatomy_topics_slug_idx" ON "anatomy_topics"("slug");

-- CreateIndex
CREATE INDEX "anatomy_topics_difficulty_idx" ON "anatomy_topics"("difficulty");

-- CreateIndex
CREATE INDEX "anatomy_topics_isActive_idx" ON "anatomy_topics"("isActive");

-- CreateIndex
CREATE INDEX "learning_progress_userId_idx" ON "learning_progress"("userId");

-- CreateIndex
CREATE INDEX "learning_progress_topicId_idx" ON "learning_progress"("topicId");

-- CreateIndex
CREATE INDEX "learning_progress_completionStatus_idx" ON "learning_progress"("completionStatus");

-- CreateIndex
CREATE UNIQUE INDEX "learning_progress_userId_topicId_key" ON "learning_progress"("userId", "topicId");

-- AddForeignKey
ALTER TABLE "anatomy_topics" ADD CONSTRAINT "anatomy_topics_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "anatomy_systems"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_progress" ADD CONSTRAINT "learning_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_progress" ADD CONSTRAINT "learning_progress_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
