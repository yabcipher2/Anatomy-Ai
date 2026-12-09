-- CreateEnum
CREATE TYPE "ReviewAssignmentKind" AS ENUM ('SCIENTIFIC', 'TRANSLATION');

-- CreateEnum
CREATE TYPE "ReviewEventAction" AS ENUM ('ROLE_CHANGED', 'REVIEWER_ASSIGNED', 'REVIEWER_DEACTIVATED', 'SEPARATION_OF_DUTIES_OVERRIDE');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserRole" ADD VALUE 'CONTENT_AUTHOR';
ALTER TYPE "UserRole" ADD VALUE 'SCIENTIFIC_REVIEWER';
ALTER TYPE "UserRole" ADD VALUE 'TRANSLATION_REVIEWER';

-- CreateTable
CREATE TABLE "review_assignments" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "ReviewAssignmentKind" NOT NULL,
    "locale" TEXT,
    "topicId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "assignedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deactivatedAt" TIMESTAMP(3),

    CONSTRAINT "review_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_events" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" "ReviewEventAction" NOT NULL,
    "topicId" TEXT,
    "reviewId" TEXT,
    "locale" TEXT,
    "blockId" TEXT,
    "reason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "review_assignments_userId_isActive_idx" ON "review_assignments"("userId", "isActive");

-- CreateIndex
CREATE INDEX "review_assignments_kind_isActive_idx" ON "review_assignments"("kind", "isActive");

-- CreateIndex
CREATE INDEX "review_assignments_topicId_idx" ON "review_assignments"("topicId");

-- CreateIndex
CREATE INDEX "review_events_action_idx" ON "review_events"("action");

-- CreateIndex
CREATE INDEX "review_events_topicId_idx" ON "review_events"("topicId");

-- CreateIndex
CREATE INDEX "review_events_createdAt_idx" ON "review_events"("createdAt");

-- AddForeignKey
ALTER TABLE "review_assignments" ADD CONSTRAINT "review_assignments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_assignments" ADD CONSTRAINT "review_assignments_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_assignments" ADD CONSTRAINT "review_assignments_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_events" ADD CONSTRAINT "review_events_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
