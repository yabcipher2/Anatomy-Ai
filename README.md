# Anatomy AI - Stage 1: Foundation

AI-powered Anatomy Learning Platform for students and independent learners.

## 🏗️ Architecture Overview

This is a **monorepo** containing:

- **Web Application** (`apps/web`) - React + TypeScript + Vite + Tailwind CSS
- **Mobile Application** (`apps/mobile`) - React Native + Expo
- **Backend API** (`apps/api`) - Node.js + Express + Prisma + PostgreSQL
- **Shared Packages** (`packages/`) - i18n, types, and utilities

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### 1. Clone and Install

```bash
git clone <repository-url>
cd Anatomy-Ai

# Install root dependencies
npm install

# Install API dependencies
cd apps/api
npm install

# Install Web dependencies
cd ../web
npm install

# Install Mobile dependencies (optional)
cd ../mobile
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
createdb anatomy_ai

# Configure environment variables
cd apps/api
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_URL="postgresql://username:password@localhost:5432/anatomy_ai?schema=public"

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed
```

### 3. Start Development Servers

**Terminal 1 - API Server:**
```bash
cd apps/api
npm run dev
```

**Terminal 2 - Web Application:**
```bash
cd apps/web
npm run dev
```

**Terminal 3 - Mobile (Optional):**
```bash
cd apps/mobile
npm start
```

## 🌍 Supported Languages

- English (en)
- Amharic (am) - አማርኛ
- Afaan Oromo (om) - Afaan Oromoo
- Arabic (ar) - العربية (RTL)
- French (fr) - Français
- Spanish (es) - Español

## 🔐 Demo Credentials

After seeding the database:

**Admin:**
- Email: admin@anatomyai.com
- Password: admin123

**Student:**
- Email: student@example.com
- Password: student123

## 📋 API Endpoints

Base URL: `http://localhost:5000/api/v1`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout (requires auth)
- `GET /auth/me` - Get current user (requires auth)

### Health
- `GET /health` - API health check

## 🧪 Testing

```bash
# Run API tests
cd apps/api
npm run test:run
```

## 🤖 AI Integration

AI service architecture supports multiple providers:
- Google Gemini (configured)
- OpenAI (prepared)
- Anthropic Claude (prepared)

Configure in `.env`:
```
GEMINI_API_KEY=your-api-key-here
AI_PROVIDER=gemini
```

## 📁 Project Structure

```
Anatomy-Ai/
├── apps/
│   ├── api/              # Backend API
│   │   ├── prisma/       # Database schema & migrations
│   │   ├── src/
│   │   │   ├── config/   # Configuration
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   └── package.json
│   ├── web/              # React web app
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   ├── lib/
│   │   │   └── types/
│   │   └── package.json
│   └── mobile/           # React Native app
│       ├── app/
│       └── package.json
├── packages/
│   └── i18n/             # Internationalization
│       └── locales/
├── docs/                 # Documentation
└── package.json
```

## 🔒 Security Features

- Secure password hashing with bcrypt
- JWT authentication
- Environment variable protection
- CORS configuration
- Rate limiting
- Input validation with Zod
- SQL injection protection via Prisma
- XSS protection with Helmet

## 📝 Environment Variables

### API (.env)

```bash
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your-api-key
AI_PROVIDER=gemini
```

## 🎯 Stage 1 Completed Features

✅ Monorepo architecture
✅ PostgreSQL database with Prisma ORM
✅ User authentication (register/login)
✅ Role-based authorization
✅ Multilingual support (6 languages)
✅ AI provider architecture
✅ Web application with authentication
✅ Mobile app foundation
✅ API tests
✅ Documentation

## 🚧 Stage 2 Planned Features

- Anatomy content library
- Interactive 3D models
- AI-powered tutoring
- Quiz generation
- Learning progress tracking
- Flashcards
- Admin dashboard
- Analytics

## 📚 Documentation

See `/docs` folder for:
- Architecture details
- API documentation
- Database schema
- Development guidelines

## 🛠️ Technology Stack

**Frontend:**
- React 19
- TypeScript 7
- Vite 8
- Tailwind CSS 4
- React Query
- Zustand
- React Hook Form
- Zod

**Backend:**
- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT
- Winston (logging)

**Mobile:**
- React Native
- Expo
- Expo Router

**AI:**
- Google Gemini API
- Provider-agnostic architecture

## 📄 License

Proprietary - All rights reserved

## 👥 Support

For questions and support, contact the development team.
