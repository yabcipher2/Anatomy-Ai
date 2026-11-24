# Anatomy AI Phase 2 - API Quick Reference

**Base URL:** `http://localhost:3000`  
**API Version:** v1  
**Authentication:** JWT Bearer token (for protected endpoints)

---

## Public Endpoints (No Auth Required)

### Systems
```bash
# Get all systems with pagination
GET /systems?skip=0&take=10

# Get system by slug
GET /systems/circulatory

# Get topics for a system
GET /systems/{systemId}/topics?skip=0&take=10
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "systems": [
      {
        "id": "sys-001",
        "name": "Circulatory System",
        "slug": "circulatory",
        "description": "Study of heart, blood vessels, and blood",
        "topicsCount": 5,
        "sortOrder": 1,
        "isActive": true
      }
    ],
    "pagination": {
      "total": 9,
      "skip": 0,
      "take": 10,
      "hasMore": false
    }
  }
}
```

### Topics
```bash
# Get topic details by ID
GET /topics/{topicId}?language=en

# Get structures for a topic
GET /topics/{topicId}/structures
```

**Response Example:**
```json
{
  "success": true,
  "data": {
    "id": "topic-001",
    "title": "The Human Heart",
    "slug": "human-heart",
    "description": "Learn the structure and function of the heart",
    "difficulty": "BEGINNER",
    "has3DContent": true,
    "hasAnimation": true,
    "contentStatus": "PUBLISHED",
    "system": { "id": "sys-001", "name": "Circulatory System" }
  }
}
```

### Search
```bash
# Search topics
GET /search/topics?query=heart&difficulty=BEGINNER&has3DContent=true&skip=0&take=10

# Search structures
GET /search/structures?query=artery&systemId={systemId}&skip=0&take=10
```

**Query Parameters:**
- `query` (string) - Search term
- `difficulty` (string) - BEGINNER, INTERMEDIATE, ADVANCED
- `contentStatus` (string) - DRAFT, REVIEW, APPROVED, PUBLISHED
- `has3DContent` (boolean) - true/false
- `hasAnimation` (boolean) - true/false
- `systemId` (string) - Filter by system
- `language` (string) - en, am, om, ar, fr, es (default: en)
- `skip` (number) - Pagination offset
- `take` (number) - Items per page (max 50)

---

## Protected Endpoints (Requires JWT Token)

### Authentication
```bash
# Get current user
GET /auth/me
Header: Authorization: Bearer <jwt_token>
```

### Progress - User Learning Stats
```bash
# Get user's overall stats
GET /progress/stats
Header: Authorization: Bearer <jwt_token>

# Response:
{
  "success": true,
  "data": {
    "userId": "user-001",
    "totalTopics": 42,
    "completedTopics": 15,
    "inProgressTopics": 8,
    "averageScore": 87.5,
    "totalTimeSpent": 7200000,  // milliseconds
    "completionPercentage": 35
  }
}
```

### Progress - System Level
```bash
# Get progress for specific system
GET /progress/systems/{systemId}
Header: Authorization: Bearer <jwt_token>

# Response:
{
  "success": true,
  "data": {
    "systemId": "sys-001",
    "totalTopics": 5,
    "completedTopics": 2,
    "inProgressTopics": 1,
    "completionPercentage": 40,
    "progress": [...]
  }
}
```

### Progress - Topics with Status
```bash
# Get all topics for system with user progress
GET /progress/systems/{systemId}/topics
Header: Authorization: Bearer <jwt_token>

# Response:
{
  "success": true,
  "data": [
    {
      "id": "topic-001",
      "title": "The Heart",
      "systemId": "sys-001",
      "progress": {
        "status": "COMPLETED",
        "score": 92,
        "timeSpent": 1800000,
        "lastAccessedAt": "2026-11-21T10:30:00Z"
      }
    }
  ]
}
```

### Progress - Topic Level
```bash
# Get progress on specific topic
GET /progress/topics/{topicId}
Header: Authorization: Bearer <jwt_token>

# Update progress on topic
POST /progress/topics/{topicId}
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "status": "IN_PROGRESS",  // NOT_STARTED, IN_PROGRESS, COMPLETED
  "score": 85,              // optional
  "timeSpent": 1800000      // milliseconds
}

# Mark topic as completed
POST /progress/topics/{topicId}/complete
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "score": 90  // optional
}
```

---

## Admin Endpoints (Requires JWT + ADMIN Role)

### Create System
```bash
POST /systems
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "name": "Nervous System",
  "slug": "nervous-system",
  "description": "Study of brain, spinal cord, and nerves",
  "iconName": "brain",
  "sortOrder": 2
}
```

### Update System
```bash
PUT /systems/{id}
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "name": "Updated name",
  "sortOrder": 3
}
```

### Create Topic
```bash
POST /topics
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "systemId": "sys-001",
  "title": "Blood Flow",
  "slug": "blood-flow",
  "description": "How blood moves through the body",
  "difficulty": "INTERMEDIATE",
  "imageUrl": "https://...",
  "sortOrder": 1
}
```

### Update Topic
```bash
PUT /topics/{topicId}
Header: Authorization: Bearer <jwt_token>
Content-Type: application/json

Body:
{
  "title": "Updated title",
  "difficulty": "ADVANCED",
  "has3DContent": true,
  "hasAnimation": true,
  "contentStatus": "APPROVED"
}
```

### Publish Topic
```bash
POST /topics/{topicId}/publish
Header: Authorization: Bearer <jwt_token>

Response: Updates contentStatus to PUBLISHED
```

---

## Error Responses

### 400 - Bad Request
```json
{
  "success": false,
  "message": "Name and slug are required",
  "statusCode": 400
}
```

### 401 - Unauthorized
```json
{
  "success": false,
  "message": "Authentication required",
  "statusCode": 401
}
```

### 403 - Forbidden
```json
{
  "success": false,
  "message": "Admin access required",
  "statusCode": 403
}
```

### 404 - Not Found
```json
{
  "success": false,
  "message": "Topic not found",
  "statusCode": 404
}
```

### 500 - Server Error
```json
{
  "success": false,
  "message": "Failed to fetch systems",
  "statusCode": 500
}
```

---

## Common Status Values

### Progress Status
- `NOT_STARTED` - Not yet accessed
- `IN_PROGRESS` - Currently learning
- `COMPLETED` - Finished topic

### Content Status
- `DRAFT` - Work in progress
- `REVIEW` - Under review
- `APPROVED` - Review passed
- `PUBLISHED` - Live for users

### Difficulty
- `BEGINNER` - Introductory content
- `INTERMEDIATE` - Some prior knowledge
- `ADVANCED` - Expert level

### Languages
- `en` - English
- `am` - Amharic
- `om` - Oromo
- `ar` - Arabic
- `fr` - French
- `es` - Spanish

---

## Getting a JWT Token

```bash
# Register
POST /auth/register
Content-Type: application/json

Body:
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

# Login
POST /auth/login
Content-Type: application/json

Body:
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

# Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-001",
      "email": "user@example.com",
      "role": "USER"
    }
  }
}
```

---

## Rate Limiting

- No explicit rate limiting yet (can be added per route)
- Pagination max: 50 items per request
- Search queries: Recommended timeout 5 seconds

---

## Example cURL Requests

### Search for heart topics
```bash
curl -X GET "http://localhost:3000/search/topics?query=heart&language=en"
```

### Get user stats (requires token)
```bash
curl -X GET "http://localhost:3000/progress/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update progress
```bash
curl -X POST "http://localhost:3000/progress/topics/topic-001" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "score": 85,
    "timeSpent": 1800000
  }'
```

### Create new system (admin only)
```bash
curl -X POST "http://localhost:3000/systems" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Skeletal System",
    "slug": "skeletal-system",
    "description": "Bones and joints",
    "iconName": "bones",
    "sortOrder": 1
  }'
```

---

## Pagination Examples

### Getting page 2 of systems (10 per page)
```bash
GET /systems?skip=10&take=10
```

### Getting search results with pagination
```bash
GET /search/topics?query=heart&skip=20&take=15
```

### Response includes hasMore flag
```json
{
  "pagination": {
    "total": 150,
    "skip": 20,
    "take": 15,
    "hasMore": true  // More results available
  }
}
```

---

## Content Negotiation

### Language-Specific Content
```bash
# Get topic in Spanish
GET /topics/human-heart?language=es

# Search in French
GET /search/topics?query=coeur&language=fr
```

---

**Last Updated:** November 21, 2026  
**API Status:** ✅ Ready for deployment (pending database migration)
