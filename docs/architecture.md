# Anatomy AI - Architecture Documentation

## System Overview

Anatomy AI is a multilingual, AI-powered anatomy learning platform built as a modern monorepo with separate web, mobile, and backend applications.

## Architecture Principles

1. **Separation of Concerns** - Clear boundaries between frontend, mobile, and backend
2. **Provider Agnostic** - AI services designed to support multiple providers
3. **Type Safety** - TypeScript throughout the stack
4. **Security First** - Authentication, authorization, validation at every layer
5. **Scalability** - Modular structure supports horizontal scaling
6. **Internationalization** - Multi-language support from the foundation

## Application Architecture

### Web Application (`apps/web`)

**Technology Stack:**
- React 19 with TypeScript
- Vite for build tooling
- Tailwind CSS 4 for styling
- React Router for navigation
- React Query for server state
- Zustand for client state
- React Hook Form + Zod for forms

**Key Features:**
- Server-side proxy to API
- JWT token management
- Protected routes
- Language selector with RTL support
- Responsive design

**Authentication Flow:**
1. User submits credentials
2. API validates and returns JWT
3. Token stored in localStorage and Zustand
4. Axios interceptor adds token to requests
5. 401 responses trigger automatic logout

### Mobile Application (`apps/mobile`)

**Technology Stack:**
- React Native with Expo
- Expo Router for navigation
- TypeScript
- Same state management as web

**Status:** Foundation prepared, full implementation in Stage 2

### Backend API (`apps/api`)

**Technology Stack:**
- Node.js with Express
- TypeScript with ES Modules
- Prisma ORM
- PostgreSQL database
- JWT authentication
- Winston logging
- Zod validation
- Vitest for testing

**Architecture Layers:**

1. **Routes** (`src/routes/`)
   - Define API endpoints
   - Apply middleware
   - Map to controllers

2. **Middleware** (`src/middleware/`)
   - Authentication (JWT verification)
   - Authorization (role-based)
   - Validation (Zod schemas)
   - Error handling

3. **Controllers** (`src/controllers/`)
   - Handle HTTP requests
   - Call service methods
   - Return formatted responses

4. **Services** (`src/services/`)
   - Business logic
   - Database operations
   - External API calls

5. **Configuration** (`src/config/`)
   - Environment variables
   - Database connection
   - API keys

## Database Schema

### Users
```prisma
model User {
  id                String
  fullName          String
  email             String @unique
  passwordHash      String
  role              UserRole
  preferredLanguage String
  profileImage      String?
  isActive          Boolean
  createdAt         DateTime
  updatedAt         DateTime
}
```

### Anatomy Systems
```prisma
model AnatomySystem {
  id          String
  name        String @unique
  slug        String @unique
  description String?
  iconName    String?
  sortOrder   Int
  isActive    Boolean
  topics      AnatomyTopic[]
}
```

### Anatomy Topics
```prisma
model AnatomyTopic {
  id          String
  systemId    String
  title       String
  slug        String @unique
  description String?
  content     String?
  difficulty  DifficultyLevel
  imageUrl    String?
  videoUrl    String?
  sortOrder   Int
  isActive    Boolean
  system      AnatomySystem
}
```

### Learning Progress
```prisma
model LearningProgress {
  id                 String
  userId             String
  topicId            String
  completionStatus   CompletionStatus
  progressPercentage Int
  lastAccessedAt     DateTime
  completedAt        DateTime?
  user               User
  topic              AnatomyTopic
}
```

## AI Service Architecture

### Provider Pattern

```typescript
interface AIProvider {
  generateText(prompt: string): Promise<string>;
  generateStructuredOutput<T>(prompt: string, schema: any): Promise<T>;
  checkAvailability(): Promise<boolean>;
}
```

**Current Providers:**
- GeminiProvider (Google Gemini API)

**Prepared for:**
- OpenAIProvider
- AnthropicProvider

### AI Service Layer

The `AIService` class manages providers:
- Maintains provider registry
- Routes requests to active provider
- Handles provider switching
- Error handling and fallbacks

**Configuration:**
```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
```

## Security Architecture

### Authentication
- bcrypt password hashing (10 rounds)
- JWT tokens with configurable expiration
- Token refresh strategy (future)

### Authorization
- Role-based access control (RBAC)
- Middleware checks on protected routes
- User roles: STUDENT, ADMIN, SUPER_ADMIN

### Input Validation
- Zod schemas for all inputs
- Validation middleware
- Sanitization before database operations

### API Security
- Helmet.js for HTTP headers
- CORS configuration
- Rate limiting (100 req/15min default)
- SQL injection prevention (Prisma)

## Internationalization

### Implementation
- i18next for translations
- Separate translation files per language
- Language selection stored in user profile
- RTL support for Arabic

### Language Files
```
packages/i18n/locales/
  ├── en.json
  ├── am.json (Amharic)
  ├── om.json (Afaan Oromo)
  ├── ar.json (Arabic)
  ├── fr.json (French)
  └── es.json (Spanish)
```

## Error Handling

### API Error Response Format
```typescript
{
  success: false,
  error: "Error message",
  errors?: { field: ["validation error"] }
}
```

### Error Types
1. **Validation Errors** (400) - Invalid input
2. **Authentication Errors** (401) - Invalid/missing token
3. **Authorization Errors** (403) - Insufficient permissions
4. **Not Found Errors** (404) - Resource not found
5. **Conflict Errors** (409) - Duplicate resource
6. **Server Errors** (500) - Internal failures

## Logging

### Winston Configuration
- Console logs in development
- File logs in production
- Error logs: `logs/error.log`
- Combined logs: `logs/combined.log`

### Log Levels
- `error` - Errors and exceptions
- `warn` - Warnings
- `info` - Important events
- `debug` - Detailed debugging (dev only)

## Deployment Considerations

### Environment-Specific Configuration
- Development: verbose logging, CORS open
- Production: minimal logging, strict CORS, secure headers

### Database Migrations
```bash
npm run prisma:migrate      # Create migration
npm run prisma:generate     # Generate client
npm run prisma:seed         # Seed data
```

### Scaling Strategy (Future)
- Horizontal API scaling behind load balancer
- Database connection pooling
- Redis for session storage
- CDN for static assets
- Separate AI service microservice

## Testing Strategy

### Backend Tests
- Unit tests for services
- Integration tests for API endpoints
- Authentication flow tests
- Vitest test runner

### Test Coverage Goals
- Controllers: 80%+
- Services: 90%+
- Middleware: 85%+

## Development Workflow

1. **Feature Branch** - Create from main
2. **Development** - Implement with tests
3. **Local Testing** - Run test suite
4. **Code Review** - Team review
5. **Integration** - Merge to main
6. **Deployment** - Automated CI/CD

## Performance Considerations

### Database
- Indexes on frequently queried fields
- Eager loading with Prisma includes
- Pagination for large result sets

### API
- Response compression
- Efficient JSON serialization
- Query result caching (future)

### Frontend
- Code splitting with Vite
- Lazy loading routes
- Image optimization
- Bundle size monitoring

## Monitoring and Observability (Future)

### Metrics
- Request rate
- Response times
- Error rates
- Database query performance

### Tools
- Application Performance Monitoring (APM)
- Error tracking (Sentry)
- Log aggregation
- Health check endpoints

## Stage 2 Architecture Plans

1. **Content Management System**
   - Admin interface for anatomy content
   - Media upload and management
   - Content versioning

2. **Real-time Features**
   - WebSocket connections
   - Live AI tutoring sessions
   - Collaborative learning

3. **Analytics Pipeline**
   - User activity tracking
   - Learning pattern analysis
   - Progress predictions

4. **Microservices**
   - Separate AI service
   - Media processing service
   - Notification service
