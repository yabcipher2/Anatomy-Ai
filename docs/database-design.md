# Database Design - Anatomy AI

## Overview

Anatomy AI uses PostgreSQL as the primary database with Prisma ORM for type-safe database access.

## Schema Design

### Users Table

Stores user accounts and authentication information.

**Table:** `users`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String (CUID) | PRIMARY KEY | Unique identifier |
| fullName | String | NOT NULL | User's full name |
| email | String | UNIQUE, NOT NULL | Email address |
| passwordHash | String | NOT NULL | Bcrypt hashed password |
| role | UserRole | DEFAULT 'STUDENT' | User role |
| preferredLanguage | String | DEFAULT 'en' | ISO language code |
| profileImage | String | NULLABLE | Profile image URL |
| isActive | Boolean | DEFAULT true | Account status |
| createdAt | DateTime | DEFAULT now() | Creation timestamp |
| updatedAt | DateTime | AUTO UPDATE | Last update timestamp |

**Indexes:**
- `email` (unique)
- `role`

**User Roles Enum:**
```sql
CREATE TYPE UserRole AS ENUM ('STUDENT', 'ADMIN', 'SUPER_ADMIN');
```

---

### Anatomy Systems Table

Represents the major systems of human anatomy.

**Table:** `anatomy_systems`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String (CUID) | PRIMARY KEY | Unique identifier |
| name | String | UNIQUE, NOT NULL | System name |
| slug | String | UNIQUE, NOT NULL | URL-friendly identifier |
| description | String | NULLABLE | System description |
| iconName | String | NULLABLE | Icon identifier |
| sortOrder | Integer | DEFAULT 0 | Display order |
| isActive | Boolean | DEFAULT true | Visibility status |
| createdAt | DateTime | DEFAULT now() | Creation timestamp |
| updatedAt | DateTime | AUTO UPDATE | Last update timestamp |

**Indexes:**
- `slug` (unique)
- `isActive`

**Initial Systems:**
1. Skeletal System
2. Muscular System
3. Nervous System
4. Cardiovascular System
5. Respiratory System
6. Digestive System
7. Urinary System
8. Reproductive System
9. Integumentary System

---

### Anatomy Topics Table

Individual learning topics within anatomy systems.

**Table:** `anatomy_topics`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String (CUID) | PRIMARY KEY | Unique identifier |
| systemId | String | FOREIGN KEY, NOT NULL | Reference to anatomy_systems |
| title | String | NOT NULL | Topic title |
| slug | String | UNIQUE, NOT NULL | URL-friendly identifier |
| description | String | NULLABLE | Brief description |
| content | Text | NULLABLE | Full topic content |
| difficulty | DifficultyLevel | DEFAULT 'BEGINNER' | Difficulty level |
| imageUrl | String | NULLABLE | Featured image URL |
| videoUrl | String | NULLABLE | Educational video URL |
| sortOrder | Integer | DEFAULT 0 | Display order |
| isActive | Boolean | DEFAULT true | Visibility status |
| createdAt | DateTime | DEFAULT now() | Creation timestamp |
| updatedAt | DateTime | AUTO UPDATE | Last update timestamp |

**Indexes:**
- `systemId`
- `slug` (unique)
- `difficulty`
- `isActive`

**Difficulty Levels Enum:**
```sql
CREATE TYPE DifficultyLevel AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
```

**Foreign Keys:**
- `systemId` → `anatomy_systems(id)` ON DELETE CASCADE

---

### Learning Progress Table

Tracks user progress through anatomy topics.

**Table:** `learning_progress`

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | String (CUID) | PRIMARY KEY | Unique identifier |
| userId | String | FOREIGN KEY, NOT NULL | Reference to users |
| topicId | String | FOREIGN KEY, NOT NULL | Reference to anatomy_topics |
| completionStatus | CompletionStatus | DEFAULT 'NOT_STARTED' | Progress status |
| progressPercentage | Integer | DEFAULT 0 | Completion percentage (0-100) |
| lastAccessedAt | DateTime | DEFAULT now() | Last viewed timestamp |
| completedAt | DateTime | NULLABLE | Completion timestamp |
| createdAt | DateTime | DEFAULT now() | Creation timestamp |
| updatedAt | DateTime | AUTO UPDATE | Last update timestamp |

**Indexes:**
- `userId`
- `topicId`
- `completionStatus`
- `(userId, topicId)` (unique composite)

**Completion Status Enum:**
```sql
CREATE TYPE CompletionStatus AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED');
```

**Foreign Keys:**
- `userId` → `users(id)` ON DELETE CASCADE
- `topicId` → `anatomy_topics(id)` ON DELETE CASCADE

---

## Relationships

### One-to-Many

**AnatomySystem → AnatomyTopic**
- One system has many topics
- Deleting a system cascades to topics

**User → LearningProgress**
- One user has many progress records
- Deleting a user cascades to progress

**AnatomyTopic → LearningProgress**
- One topic has many progress records
- Deleting a topic cascades to progress

### Entity Relationship Diagram

```
┌─────────────┐
│   Users     │
├─────────────┤
│ id (PK)     │
│ fullName    │
│ email       │
│ role        │
│ ...         │
└──────┬──────┘
       │
       │ 1:N
       │
       ▼
┌──────────────────┐
│ LearningProgress │
├──────────────────┤
│ id (PK)          │
│ userId (FK)      │
│ topicId (FK)     │
│ status           │
│ ...              │
└────────┬─────────┘
         │
         │ N:1
         │
         ▼
┌──────────────┐       ┌─────────────────┐
│AnatomyTopics │ N:1   │ AnatomySystems  │
├──────────────┤◄──────┤─────────────────┤
│ id (PK)      │       │ id (PK)         │
│ systemId(FK) │       │ name            │
│ title        │       │ slug            │
│ ...          │       │ ...             │
└──────────────┘       └─────────────────┘
```

---

## Migrations

### Initial Migration

Creates all tables, enums, and relationships.

```bash
npx prisma migrate dev --name init
```

### Migration Files

Located in: `apps/api/prisma/migrations/`

Each migration contains:
- `migration.sql` - SQL statements
- Timestamp prefix for ordering

---

## Seeding

### Seed Data

Located in: `apps/api/prisma/seed.ts`

**Includes:**
- Demo admin user
- Demo student user
- 9 anatomy systems
- Sample topics for Skeletal System

**Run seed:**
```bash
npm run prisma:seed
```

---

## Queries

### Common Patterns

**Get user with progress:**
```typescript
const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    learningProgress: {
      include: {
        topic: true,
      },
    },
  },
});
```

**Get system with topics:**
```typescript
const system = await prisma.anatomySystem.findUnique({
  where: { slug: 'skeletal-system' },
  include: {
    topics: {
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    },
  },
});
```

**Update progress:**
```typescript
await prisma.learningProgress.upsert({
  where: {
    userId_topicId: {
      userId: userId,
      topicId: topicId,
    },
  },
  update: {
    completionStatus: 'COMPLETED',
    progressPercentage: 100,
    completedAt: new Date(),
  },
  create: {
    userId,
    topicId,
    completionStatus: 'COMPLETED',
    progressPercentage: 100,
    completedAt: new Date(),
  },
});
```

---

## Performance Optimization

### Indexes

All foreign keys are indexed automatically by Prisma.

Additional indexes on:
- User email (unique lookup)
- User role (filtering)
- Topic slug (unique lookup)
- Topic difficulty (filtering)
- System slug (unique lookup)
- Progress status (filtering)

### Query Optimization

1. **Select specific fields:**
   ```typescript
   await prisma.user.findMany({
     select: { id: true, fullName: true, email: true },
   });
   ```

2. **Pagination:**
   ```typescript
   await prisma.anatomyTopic.findMany({
     skip: page * limit,
     take: limit,
   });
   ```

3. **Eager loading:**
   ```typescript
   await prisma.anatomySystem.findMany({
     include: { topics: true },
   });
   ```

---

## Backup Strategy

### Development
- Regular database dumps
- Git-tracked migrations

### Production (Future)
- Automated daily backups
- Point-in-time recovery
- Backup retention policy
- Disaster recovery plan

---

## Future Schema Extensions

### Stage 2 Additions

**Quizzes Table:**
```prisma
model Quiz {
  id        String
  topicId   String
  title     String
  questions Json    // Array of question objects
  createdAt DateTime
}
```

**QuizAttempts Table:**
```prisma
model QuizAttempt {
  id         String
  userId     String
  quizId     String
  answers    Json
  score      Int
  completedAt DateTime
}
```

**Flashcards Table:**
```prisma
model Flashcard {
  id          String
  topicId     String
  question    String
  answer      String
  difficulty  DifficultyLevel
}
```

**UserActivity Table:**
```prisma
model UserActivity {
  id         String
  userId     String
  activityType String
  metadata   Json
  createdAt  DateTime
}
```
