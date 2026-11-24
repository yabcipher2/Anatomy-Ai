# Anatomy AI - Setup Instructions

## Prerequisites

Ensure you have installed:

- **Node.js** 18 or higher
- **npm** (comes with Node.js)
- **PostgreSQL** 14 or higher
- **Git** (optional, for version control)

## Step-by-Step Setup

### 1. Install Dependencies

Open **three separate terminal windows** and run:

**Terminal 1 - Backend API:**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm install
```

**Terminal 2 - Web Application:**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\web"
npm install
```

**Terminal 3 - Shared Packages:**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\packages\i18n"
npm install
```

### 2. Database Setup

**Create PostgreSQL Database:**
```powershell
# Using psql or pgAdmin, create database:
createdb anatomy_ai

# Or using psql:
psql -U postgres
CREATE DATABASE anatomy_ai;
\q
```

**Configure Environment Variables:**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
cp .env.example .env

# Edit .env file with your credentials:
# DATABASE_URL="postgresql://postgres:your_password@localhost:5432/anatomy_ai?schema=public"
# JWT_SECRET=your-super-secret-key-change-this
```

**Run Migrations:**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run prisma:generate
npm run prisma:migrate
```

**Seed Database:**
```powershell
npm run prisma:seed
```

### 3. Start Development Servers

**Terminal 1 - API Server (Port 5000):**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run dev
```

**Terminal 2 - Web Application (Port 5173):**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\web"
npm run dev
```

**Terminal 3 - Mobile (Optional):**
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\mobile"
npm install
npm start
```

### 4. Access the Application

- **Web Application:** http://localhost:5173
- **API:** http://localhost:5000/api/v1
- **API Health:** http://localhost:5000/api/v1/health

### 5. Login with Demo Accounts

**Student Account:**
- Email: `student@example.com`
- Password: `student123`

**Admin Account:**
- Email: `admin@anatomyai.com`
- Password: `admin123`

## Testing

Run backend tests:
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run test:run
```

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Verify PostgreSQL is running
2. Check your `.env` DATABASE_URL is correct
3. Ensure the database `anatomy_ai` exists
4. Verify your PostgreSQL username and password

### Port Already in Use

If ports 5000 or 5173 are already in use:

**Change API Port:**
Edit `apps/api/.env`:
```
PORT=5001
```

**Change Web Port:**
Edit `apps/web/vite.config.ts`:
```typescript
server: {
  port: 5174,
  // ...
}
```

### Module Not Found Errors

Run:
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm install

cd ..\web
npm install
```

### Prisma Client Not Generated

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run prisma:generate
```

## Optional: AI Configuration

To enable AI features, add to `apps/api/.env`:

```env
GEMINI_API_KEY=your-google-gemini-api-key-here
AI_PROVIDER=gemini
```

Get a free API key from: https://makersuite.google.com/app/apikey

## Next Steps

1. ✅ Complete Stage 1 setup
2. ✅ Test authentication (register/login)
3. ✅ Explore the dashboard
4. ✅ Switch between languages
5. Wait for Stage 2 implementation (anatomy content, AI tutor, quizzes)

## Need Help?

- Check `/docs` folder for detailed documentation
- Review `README.md` in project root
- Examine individual app READMEs
