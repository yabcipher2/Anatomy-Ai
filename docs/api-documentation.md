# Anatomy AI - API Documentation

## Base URL

```
http://localhost:5000/api/v1
```

## Authentication

Most endpoints require authentication via JWT Bearer token.

**Header Format:**
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "errors": {
    "field": ["Validation error message"]
  }
}
```

## Endpoints

### Health Check

#### GET /health

Check API health status.

**Response:**
```json
{
  "success": true,
  "message": "Anatomy AI API is running",
  "timestamp": "2024-11-20T10:30:00.000Z",
  "version": "v1"
}
```

---

## Authentication Endpoints

### Register User

#### POST /auth/register

Register a new student account.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "preferredLanguage": "en"
}
```

**Validation:**
- `fullName`: minimum 2 characters
- `email`: valid email format
- `password`: minimum 8 characters
- `preferredLanguage`: optional, defaults to "en"

**Success Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "clx123abc",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "STUDENT",
      "preferredLanguage": "en",
      "profileImage": null,
      "isActive": true,
      "createdAt": "2024-11-20T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Validation failed
- `409` - User with this email already exists

---

### Login

#### POST /auth/login

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clx123abc",
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "STUDENT",
      "preferredLanguage": "en",
      "profileImage": null,
      "isActive": true,
      "createdAt": "2024-11-20T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400` - Validation failed
- `401` - Invalid credentials
- `401` - Account is inactive

---

### Get Current User

#### GET /auth/me

Get authenticated user's profile.

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clx123abc",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "STUDENT",
    "preferredLanguage": "en",
    "profileImage": null,
    "isActive": true,
    "createdAt": "2024-11-20T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `401` - No token provided
- `401` - Invalid token
- `401` - Token expired
- `401` - User not found or inactive

---

### Logout

#### POST /auth/logout

Logout current user (client-side token removal).

**Authentication:** Required

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logout successful",
  "data": null
}
```

---

## User Roles

### STUDENT
- Default role for registered users
- Access to learning content
- Can track progress
- Can use AI tutor

### ADMIN
- All STUDENT permissions
- Content management
- User management (view/edit)
- Analytics access

### SUPER_ADMIN
- All ADMIN permissions
- System configuration
- User role management
- Full administrative access

---

## Error Codes

| Code | Description |
|------|-------------|
| 400  | Bad Request - Invalid input |
| 401  | Unauthorized - Authentication required |
| 403  | Forbidden - Insufficient permissions |
| 404  | Not Found - Resource doesn't exist |
| 409  | Conflict - Resource already exists |
| 429  | Too Many Requests - Rate limit exceeded |
| 500  | Internal Server Error |

---

## Rate Limiting

**Default Limits:**
- 100 requests per 15 minutes per IP
- Applies to all `/api/*` routes

**Rate Limit Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1637424600
```

**Error Response (429):**
```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later"
}
```

---

## CORS Policy

**Allowed Origins:**
- Development: `http://localhost:5173`
- Production: Configured in environment

**Allowed Methods:**
- GET, POST, PUT, PATCH, DELETE, OPTIONS

**Allowed Headers:**
- Content-Type, Authorization

---

## Stage 2 Planned Endpoints

### Anatomy Systems
- `GET /anatomy-systems` - List all systems
- `GET /anatomy-systems/:slug` - Get system details

### Anatomy Topics
- `GET /anatomy-systems/:slug/topics` - List topics
- `GET /topics/:slug` - Get topic details

### Learning Progress
- `GET /progress` - Get user's progress
- `POST /progress/:topicId` - Update progress
- `GET /progress/stats` - Get progress statistics

### AI Tutor
- `POST /ai/ask` - Ask AI a question
- `POST /ai/generate-quiz` - Generate quiz

### Quizzes
- `GET /quizzes` - List available quizzes
- `POST /quizzes/:id/submit` - Submit quiz answers
- `GET /quizzes/:id/results` - Get quiz results

### Admin
- `GET /admin/users` - List all users
- `PUT /admin/users/:id` - Update user
- `GET /admin/analytics` - Get platform analytics

---

## Development Testing

### Using curl

**Register:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Get Current User:**
```bash
curl -X GET http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
});

// Register
const { data } = await api.post('/auth/register', {
  fullName: 'Test User',
  email: 'test@example.com',
  password: 'password123',
});

// Store token
const token = data.data.token;

// Authenticated request
const user = await api.get('/auth/me', {
  headers: { Authorization: `Bearer ${token}` },
});
```
