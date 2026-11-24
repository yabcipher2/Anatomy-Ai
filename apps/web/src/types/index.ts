// ============================================
// AUTH TYPES
// ============================================

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';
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
  name: string;
  slug: string;
  description: string | null;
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
  title: string;
  slug: string;
  description?: string | Record<string, string> | null;
  content?: string | Record<string, string> | null;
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

export interface AnatomicalStructure {
  id: string;
  name: string;
  slug: string;
  scientificName?: string | null;
  commonName?: string | null;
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
  id: string;
  userId: string;
  topicId: string;
  completionStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercentage: number;
  lastAccessedAt: string;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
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
