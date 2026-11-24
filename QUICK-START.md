# 🚀 Anatomy AI - Quick Start Guide

## ✅ PostgreSQL Connection: VERIFIED

Your PostgreSQL is connected and `anatomy_ai` database is created!

---

## 📦 Step 1: Install Dependencies

Open **3 separate PowerShell terminals** and run these commands.

### Terminal 1 - Install Backend Dependencies

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm install
```

**This will take 3-5 minutes.** You'll see:
- Installing Prisma, Express, TypeScript, JWT, bcrypt, etc.
- About 40+ packages

### Terminal 2 - Install Web Dependencies

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\web"
npm install
```

**This will take 2-3 minutes.** You'll see:
- Installing React, Vite, Tailwind CSS, React Router, etc.
- About 35+ packages

### Terminal 3 - Install i18n Package Dependencies

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\packages\i18n"
npm install
```

**This will take 1-2 minutes.** You'll see:
- Installing i18next, react-i18next

---

## 🗄️ Step 2: Setup Database

After backend dependencies are installed, run:

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"

# Generate Prisma Client
npm run prisma:generate

# Create database tables
npm run prisma:migrate

# Seed demo data
npm run prisma:seed
```

**Expected output:**
```
✅ Admin user created: admin@anatomyai.com
✅ Student user created: student@example.com
✅ 9 anatomy systems created
✅ 3 sample topics created for Skeletal System
🎉 Database seeding completed successfully!
```

---

## 🚀 Step 3: Start Development Servers

### Terminal 1 - Start Backend API (Port 5000)

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run dev
```

**Expected output:**
```
✅ Database connected successfully
🚀 Server running on port 5000 in development mode
📡 API available at http://localhost:5000/api/v1
```

### Terminal 2 - Start Web Application (Port 5173)

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\web"
npm run dev
```

**Expected output:**
```
VITE v8.3.6  ready in 1234 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## 🌐 Step 4: Access the Application

Open your browser and go to: **http://localhost:5173**

---

## 🔐 Step 5: Test Login

Use these demo accounts:

### Student Account:
- **Email:** `student@example.com`
- **Password:** `student123`

### Admin Account:
- **Email:** `admin@anatomyai.com`
- **Password:** `admin123`

---

## ✅ Verification Checklist

After completing all steps, verify:

- [ ] Backend API running at http://localhost:5000
- [ ] Web app running at http://localhost:5173
- [ ] Can access landing page
- [ ] Can register new account
- [ ] Can login with demo accounts
- [ ] Can switch languages (top right selector)
- [ ] Dashboard loads after login

---

## 🧪 Test API Endpoints

### Test 1: Health Check

Open browser or use curl:
```powershell
curl http://localhost:5000/api/v1/health
```

**Expected response:**
```json
{
  "success": true,
  "message": "Anatomy AI API is running",
  "timestamp": "2024-11-20T...",
  "version": "v1"
}
```

### Test 2: Run Automated Tests

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run test:run
```

**Expected output:**
```
✓ src/__tests__/auth.test.ts (10 tests)
   ✓ Authentication API
     ✓ POST /api/v1/auth/register
       ✓ should register a new user
       ✓ should not register duplicate email
       ✓ should validate required fields
     ✓ POST /api/v1/auth/login
       ✓ should login with valid credentials
       ✓ should not login with invalid password
       ✓ should not login with non-existent email
     ✓ GET /api/v1/auth/me
       ✓ should get current user with valid token
       ✓ should not get user without token
       ✓ should not get user with invalid token
     ✓ GET /api/v1/health
       ✓ should return health status

Test Files  1 passed (1)
     Tests  10 passed (10)
```

---

## 🌍 Test Language Switching

1. Open http://localhost:5173
2. Click the **Globe icon** (top right)
3. Select a language:
   - **English** - English
   - **አማርኛ** - Amharic
   - **Afaan Oromoo** - Afaan Oromo
   - **العربية** - Arabic (notice RTL layout)
   - **Français** - French
   - **Español** - Spanish

4. All UI text should change immediately

---

## 🆘 Troubleshooting

### Problem: Backend won't start - "Database connection error"

**Solution:** Check your `.env` file has correct PostgreSQL password:
```powershell
notepad "d:\Anatomy Ai\Anatomy-Ai\apps\api\.env"
```

Update this line with your password:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/anatomy_ai?schema=public"
```

### Problem: Web app can't connect to API

**Symptoms:** Login fails, "Network Error" in browser console

**Solution:** Ensure backend API is running on port 5000:
```powershell
# In one terminal:
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run dev

# Wait for "Server running on port 5000"
# Then in another terminal start web app
```

### Problem: Port already in use

**Backend (5000):**
Edit `apps/api/.env`:
```
PORT=5001
```

**Web (5173):**
Edit `apps/web/vite.config.ts`, change `port: 5173` to `port: 5174`

### Problem: Prisma migration fails

**Solution:** Reset database:
```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"
npm run prisma:migrate -- reset
npm run prisma:migrate
npm run prisma:seed
```

### Problem: npm install fails

**Solution 1:** Clear npm cache:
```powershell
npm cache clean --force
npm install
```

**Solution 2:** Use legacy peer deps:
```powershell
npm install --legacy-peer-deps
```

---

## 📊 Project Status

- ✅ PostgreSQL connected
- ✅ Database `anatomy_ai` created
- ✅ `.env` file configured
- ⏳ Dependencies need installation (manual)
- ⏳ Database migrations need to run
- ⏳ Database seeding needed
- ⏳ Servers need to start

---

## 🎯 What You'll Have After Setup

### Backend API:
- ✅ RESTful API running on port 5000
- ✅ Authentication endpoints (register, login, logout, me)
- ✅ Health check endpoint
- ✅ JWT token authentication
- ✅ Database with users, anatomy systems, topics, progress
- ✅ 2 demo users (admin & student)
- ✅ 9 anatomy systems
- ✅ 3 sample topics

### Web Application:
- ✅ Modern React UI on port 5173
- ✅ Landing page
- ✅ Registration page
- ✅ Login page
- ✅ Student dashboard
- ✅ Language selector (6 languages)
- ✅ Protected routes
- ✅ Responsive design

### Features Working:
- ✅ User registration
- ✅ User login/logout
- ✅ JWT authentication
- ✅ Language switching
- ✅ Protected dashboard
- ✅ Database persistence

---

## 🚀 Next Steps After Setup

1. **Explore the dashboard** - Login and check the student view
2. **Test language switching** - Try all 6 languages including Arabic RTL
3. **Review the code** - Check out the architecture in `/docs`
4. **Read the documentation** - See `README.md` and docs folder
5. **Plan Stage 2** - Full anatomy content, AI tutor, quizzes!

---

## 📞 Need Help?

Check these files:
- `README.md` - Project overview
- `SETUP-INSTRUCTIONS.md` - Detailed setup
- `STAGE-1-REPORT.md` - Complete feature list
- `docs/architecture.md` - System design
- `docs/api-documentation.md` - API reference
- `docs/database-design.md` - Database schema

---

**🎉 Once you complete these steps, Anatomy AI Stage 1 will be fully operational!**
