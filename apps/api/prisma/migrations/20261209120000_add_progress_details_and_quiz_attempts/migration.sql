-- Additive student progress details and quiz attempt history.
--
-- Existing learning_progress rows are preserved: every new column is nullable
-- or has a default, and no existing value is rewritten. Quiz attempts are
-- append-only rows, so recording a new attempt never changes an older one.

ALTER TABLE "learning_progress"
  ADD COLUMN "startedAt" TIMESTAMP(3),
  ADD COLUMN "lastBlockId" TEXT,
  ADD COLUMN "completedBlockIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE INDEX "learning_progress_userId_lastAccessedAt_idx"
  ON "learning_progress"("userId", "lastAccessedAt");

CREATE TABLE "quiz_attempts" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "topicId" TEXT NOT NULL,
  "quizBlockId" TEXT NOT NULL,
  "attemptNumber" INTEGER NOT NULL,
  "answers" JSONB NOT NULL,
  "score" INTEGER NOT NULL,
  "maxScore" INTEGER NOT NULL,
  "percentage" INTEGER NOT NULL,
  "correctCount" INTEGER NOT NULL,
  "incorrectCount" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "quiz_attempts_userId_topicId_quizBlockId_attemptNumber_key"
  ON "quiz_attempts"("userId", "topicId", "quizBlockId", "attemptNumber");
CREATE INDEX "quiz_attempts_userId_createdAt_idx"
  ON "quiz_attempts"("userId", "createdAt");
CREATE INDEX "quiz_attempts_topicId_idx"
  ON "quiz_attempts"("topicId");

ALTER TABLE "quiz_attempts"
  ADD CONSTRAINT "quiz_attempts_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quiz_attempts"
  ADD CONSTRAINT "quiz_attempts_topicId_fkey"
  FOREIGN KEY ("topicId") REFERENCES "anatomy_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
