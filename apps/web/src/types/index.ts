// ============================================
// AUTH TYPES
// ============================================

export interface User {
  id: string;
  fullName: string;
  email: string;
  role:
    | 'STUDENT'
    | 'ADMIN'
    | 'SUPER_ADMIN'
    | 'CONTENT_AUTHOR'
    | 'SCIENTIFIC_REVIEWER'
    | 'TRANSLATION_REVIEWER';
  preferredLanguage: string;
  profileImage: string | null;
  isActive: boolean;
  createdAt: string;
  preferredQuality?: 'ULTRA' | 'HIGH' | 'MEDIUM' | 'LOW' | 'MINIMAL';
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  preferredLanguage?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// ============================================
// ANATOMY TYPES
// ============================================

export interface AnatomySystem {
  id: string;
  /** Localized system name for the requested language. */
  name: string;
  /** Canonical English name, always present. */
  nameEn?: string | null;
  slug: string;
  /** Localized description; English when no draft translation exists. */
  description: string | null;
  localization?: StructureLocalization | null;
  iconName: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  topicsCount?: number;
  _count?: {
    topics: number;
  };
}

export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type ContentStatus =
  | 'DRAFT'
  | 'REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'ARCHIVED';
export type ScaleLevel =
  | 'WHOLE_BODY'
  | 'BODY_SYSTEM'
  | 'ORGAN'
  | 'STRUCTURE'
  | 'TISSUE'
  | 'CELL'
  | 'ORGANELLE';

export interface AnatomyTopic {
  id: string;
  systemId: string;
  /** Localized topic title for the requested language. */
  title: string;
  /** Canonical English title, always present. */
  titleEn?: string | null;
  localization?: StructureLocalization | null;
  slug: string;
  description?: string | Record<string, string> | null;
  content?: string | Record<string, string> | null;
  /** Structured lesson rendered by the student lesson view. */
  lesson?: LessonPayload | null;
  difficulty: DifficultyLevel;
  imageUrl?: string | null;
  videoUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  structureId?: string | null;
  has3DContent: boolean;
  hasAnimation: boolean;
  recommendedScaleLevel?: ScaleLevel | null;
  contentStatus: ContentStatus;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  system?: AnatomySystem;
  learningProgressCount?: number;
}

/**
 * How a structure's content was localized for the current language.
 * `fallbackFields` lists the fields the API had to serve in English.
 */
export interface StructureLocalization {
  requestedLanguage: string;
  contentLanguage: string;
  fallbackFields: string[];
  translation: {
    status: 'REVIEWED' | 'DRAFT' | 'NONE';
    method: string | null;
    note: string | null;
    reviewedAt: string | null;
  } | null;
}

export interface AnatomicalStructure {
  id: string;
  /** Localized display name. */
  name: string;
  /** Canonical English name, always present. */
  nameEn?: string | null;
  slug: string;
  scientificName?: string | null;
  commonName?: string | null;
  localization?: StructureLocalization | null;
  systemId?: string | null;
  parentId?: string | null;
  scaleLevel: ScaleLevel;
  description?: Record<string, string> | null;
  function?: Record<string, string> | null;
  clinicalRelevance?: Record<string, string> | null;
  defaultColor: string;
  opacity: number;
  isInteractive: boolean;
  isSelectable: boolean;
  hasLabels: boolean;
  contentStatus: ContentStatus;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  publishedAt?: string | null;
  scientificSource?: string | null;
  sortOrder: number;
  isActive: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LearningProgress {
  id: string | null;
  userId: string;
  topicId: string;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  startedAt?: string | null;
  lastAccessedAt: string | null;
  completedAt?: string | null;
  lastBlockId?: string | null;
  completedBlockIds?: string[];
  createdAt: string;
  updatedAt: string;
}

/** One student's progress on one topic, as the progress API returns it. */
export interface TopicLessonProgress {
  id: string | null;
  topicId: string;
  topic: { id: string; slug: string; title: string };
  topicSlug: string;
  topicTitle: string;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
  lastBlockId: string | null;
  completedBlockIds: string[];
  lesson: {
    totalBlocks: number;
    completedBlocks: number;
    hasLesson: boolean;
    canResume: boolean;
  };
}

export interface QuizAttempt {
  id: string;
  userId?: string;
  topicId: string;
  quizBlockId: string;
  attemptNumber: number;
  answers?: Record<string, string[]>;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  createdAt: string;
}

export interface ProgressOverviewStats {
  userId: string;
  totalTopics: number;
  startedTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  notStartedTopics: number;
  overallPercentage: number;
  averageQuizPercentage: number;
  quizzesTaken: number;
  attemptsRecorded: number;
  averageScore: number;
  totalTimeSpent: number;
  completionPercentage: number;
  activeThisWeek?: number;
  completedThisWeek?: number;
}

export interface ProgressSystemSummary {
  id: string;
  name: string;
  slug: string;
  topicsTotal: number;
  topicsStarted: number;
  topicsCompleted: number;
  topicsInProgress: number;
  percentage: number;
}

export interface ProgressTopicEntry extends TopicLessonProgress {
  difficulty: DifficultyLevel;
  systemId: string;
  systemName: string | null;
  systemSlug: string | null;
  systemSortOrder: number;
  topicSortOrder: number;
}

export interface ProgressQuizEntry {
  id?: string;
  topicId: string;
  topicSlug: string;
  topicTitle: string;
  quizBlockId: string;
  attemptNumber?: number;
  score: number;
  maxScore: number;
  percentage: number;
  createdAt?: string;
  achievedAt?: string;
}

export interface ProgressOverview {
  stats: ProgressOverviewStats;
  continueLearning: ProgressTopicEntry[];
  recentActivity: ProgressTopicEntry[];
  systems: ProgressSystemSummary[];
  recentQuizAttempts: ProgressQuizEntry[];
  bestQuizScores: ProgressQuizEntry[];
  recommended: Array<{
    id: string;
    slug: string;
    title: string;
    difficulty: DifficultyLevel;
    systemId: string;
    systemName: string | null;
    systemSlug: string | null;
    systemSortOrder: number;
    topicSortOrder: number;
  }>;
}

// ============================================
// VIDEO LEARNING TYPES
// ============================================

export type VideoProvider = 'FILE' | 'HLS' | 'YOUTUBE' | 'VIMEO';

export interface VideoCaptionTrack {
  language: string;
  label: string;
  url: string;
}

export interface VideoLesson {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  learningObjectives: string[];
  captions: VideoCaptionTrack[];
  provider: VideoProvider;
  videoUrl: string;
  providerVideoId: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number;
  difficulty: DifficultyLevel;
  system: { id: string; name: string; slug: string } | null;
  topic: { id: string; title: string; slug: string } | null;
  publishedAt: string | null;
}

export interface VideoLessonList {
  lessons: VideoLesson[];
  pagination: { total: number; skip: number; take: number; hasMore: boolean };
}

export interface VideoLessonProgress {
  id?: string;
  lessonId: string;
  positionSeconds: number;
  watchedSeconds: number;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  lastWatchedAt: string | null;
  completedAt: string | null;
}

// ============================================
// STRUCTURED LESSON CONTENT
// ============================================

export type LessonLocale = 'en' | 'am' | 'om' | 'ar' | 'fr' | 'es';
export type LessonParagraphStyle = 'INTRO' | 'BODY' | 'CLINICAL' | 'SUMMARY';
export type LessonQuizQuestionType = 'SINGLE' | 'MULTIPLE';
export type LessonBlockType =
  | 'paragraph'
  | 'objectives'
  | 'terminology'
  | 'image'
  | 'structure3d'
  | 'video'
  | 'quiz';

export interface LessonQuizOption {
  id: string;
  text: string;
}

export interface LessonQuizQuestion {
  id: string;
  prompt: string;
  type: LessonQuizQuestionType;
  options: LessonQuizOption[];
  /** Only present in admin payloads; the public API withholds the answer key. */
  correctOptionIds?: string[];
  explanation?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
}

/** Provenance recorded next to a factual lesson block. */
export interface LessonSource {
  title: string;
  url: string;
  license?: string;
}

export interface LessonParagraphBlock {
  id: string;
  type: 'paragraph';
  style: LessonParagraphStyle;
  text: string;
  source?: LessonSource;
}

export interface LessonObjectivesBlock {
  id: string;
  type: 'objectives';
  items: string[];
}

export interface LessonTerminologyBlock {
  id: string;
  type: 'terminology';
  entries: { term: string; definition: string }[];
  source?: LessonSource;
}

export interface LessonImageBlock {
  id: string;
  type: 'image';
  url: string;
  alt: string;
  caption?: string;
  attribution?: string;
  license?: string;
}

export interface LessonStructureBlock {
  id: string;
  type: 'structure3d';
  structureId: string;
  label?: string;
  note?: string;
}

export interface LessonVideoBlock {
  id: string;
  type: 'video';
  videoLessonId: string;
  note?: string;
}

export interface LessonQuizBlock {
  id: string;
  type: 'quiz';
  title?: string;
  questions: LessonQuizQuestion[];
}

export type LessonBlock =
  | LessonParagraphBlock
  | LessonObjectivesBlock
  | LessonTerminologyBlock
  | LessonImageBlock
  | LessonStructureBlock
  | LessonVideoBlock
  | LessonQuizBlock;

export interface LessonDocument {
  version: 1;
  blocks: LessonBlock[];
}

export interface LessonReferenceStructure {
  id: string;
  name: string;
  slug: string;
  systemId: string | null;
  available: boolean;
}

export interface LessonReferenceVideo {
  id: string;
  slug: string;
  title: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
  available: boolean;
}

export interface LessonPayload {
  document: LessonDocument;
  language: string;
  fallbackToEnglish: boolean;
  revision: string;
  references: {
    structures: LessonReferenceStructure[];
    videos: LessonReferenceVideo[];
  };
}

export interface LessonSummary {
  hasEnglishLesson: boolean;
  blockCount: number;
  quizBlockCount: number;
  localesWithLesson: string[];
  missingLessonLocales: string[];
}

export interface QuizQuestionResult {
  questionId: string;
  correct: boolean;
  selectedOptionIds: string[];
  correctOptionIds: string[];
  explanation: string | null;
}

export interface QuizResult {
  blockId: string;
  total: number;
  correctCount: number;
  results: QuizQuestionResult[];
  /** Present when a signed-in student's attempt was stored. */
  attempt: QuizAttempt | null;
}

// ============================================
// ADMIN TOPIC MANAGEMENT
// ============================================

export type AdminTopicLocale = 'en' | 'am' | 'om' | 'ar' | 'fr' | 'es';
export type AdminTranslationState = 'MISSING' | 'DRAFT' | 'REVIEWED';

export interface TopicTranslationStatus {
  title: string | null;
  description: string | null;
  state: AdminTranslationState;
  reviewStatus: 'DRAFT' | 'REVIEWED' | 'NONE' | null;
  reviewedAt: string | null;
  method: string | null;
  note: string | null;
}

export interface TopicTranslationOverview {
  locales: Record<Exclude<AdminTopicLocale, 'en'>, TopicTranslationStatus>;
  missing: string[];
  draft: string[];
  reviewed: string[];
  translated: number;
  reviewedCount: number;
  total: number;
}

export interface AdminTopicSummary {
  id: string;
  slug: string;
  title: string;
  descriptionEn: string | null;
  systemId: string;
  system: { id: string; name: string; slug: string } | null;
  contentStatus: ContentStatus;
  difficulty: DifficultyLevel;
  isActive: boolean;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  translations: TopicTranslationOverview;
  translatedLocales: number;
  totalLocales: number;
  reviewedTranslations: number;
  missingTranslations: string[];
}

export interface AdminTranslationReviewEntry {
  status: 'DRAFT' | 'REVIEWED' | 'NONE';
  method: string | null;
  note: string | null;
  reviewedAt: string | null;
}

export interface AdminTopicDetail extends AdminTopicSummary {
  description: Record<string, string>;
  localizedTitles: Record<string, string>;
  translationReview: Record<string, AdminTranslationReviewEntry>;
  content: unknown;
  /** Parsed structured lessons keyed by locale (absent when not authored). */
  lessonContent: Record<string, LessonDocument>;
  lessonSummary: LessonSummary;
  imageUrl: string | null;
  videoUrl: string | null;
  has3DContent: boolean;
  hasAnimation: boolean;
  structureId: string | null;
  structure: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    deletedAt: string | null;
  } | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export interface TopicPublishIssue {
  field: string;
  message: string;
}

export interface AdminTopicValidation {
  topicId: string;
  contentStatus: ContentStatus;
  canPublish: boolean;
  issues: TopicPublishIssue[];
  warnings: string[];
  missingTranslations: string[];
  translations: TopicTranslationOverview;
}

export interface AdminTopicListResponse {
  topics: AdminTopicSummary[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  };
}

// ============================================
// API TYPES
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  timestamp?: string;
}
