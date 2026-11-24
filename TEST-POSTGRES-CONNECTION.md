# PostgreSQL Connection Test

## ✅ PostgreSQL 13 is Installed

Found at: `C:\Program Files\PostgreSQL\13\`

## 🔍 Test Your Connection

### Step 1: Check if PostgreSQL Service is Running

Open PowerShell as Administrator and run:

```powershell
Get-Service -Name "postgresql*"
```

**Expected output:**
```
Status   Name               DisplayName
------   ----               -----------
Running  postgresql-x64-13  postgresql-x64-13 - PostgreSQL Ser...
```

If status is "Stopped", start it:
```powershell
Start-Service postgresql-x64-13
```

### Step 2: Test Connection with psql

Open a new PowerShell window and run:

```powershell
& "C:\Program Files\PostgreSQL\13\bin\psql.exe" -U postgres
```

You'll be prompted for a password. Try:
- The password you set during installation
- `postgres` (common default)
- `admin`
- Just press Enter (if no password was set)

### Step 3: If Connection Works

Once connected, you'll see:
```
postgres=#
```

Run these commands:

```sql
-- Check version
SELECT version();

-- Check if anatomy_ai database exists
SELECT datname FROM pg_database WHERE datname = 'anatomy_ai';

-- If it doesn't exist, create it:
CREATE DATABASE anatomy_ai;

-- List all databases
\l

-- Exit
\q
```

### Step 4: Update .env File

I've already created `apps/api/.env` with this configuration:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/anatomy_ai?schema=public"
```

**Update the password** in this line:
```
postgresql://postgres:YOUR_PASSWORD@localhost:5432/anatomy_ai
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

### Step 5: Test with Prisma

Once your .env is configured:

```powershell
cd "d:\Anatomy Ai\Anatomy-Ai\apps\api"

# Install dependencies (may take 3-5 minutes)
npm install

# Generate Prisma client
npm run prisma:generate

# Test connection
npm run prisma:migrate

# Seed database
npm run prisma:seed
```

## 🆘 Troubleshooting

### Problem: Can't remember PostgreSQL password

**Solution 1 - Reset via pgAdmin:**
1. Open pgAdmin (should be installed with PostgreSQL)
2. Right-click on PostgreSQL 13 server
3. Properties → Connection
4. Check/update password

**Solution 2 - Reset via command line:**
1. Find `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\13\data\`)
2. Open as Administrator
3. Change `md5` to `trust` for local connections:
   ```
   # IPv4 local connections:
   host    all             all             127.0.0.1/32            trust
   ```
4. Restart PostgreSQL service:
   ```powershell
   Restart-Service postgresql-x64-13
   ```
5. Connect without password and set new one:
   ```powershell
   & "C:\Program Files\PostgreSQL\13\bin\psql.exe" -U postgres
   ```
   ```sql
   ALTER USER postgres PASSWORD 'newpassword';
   ```
6. Change `trust` back to `md5` in pg_hba.conf
7. Restart service again

### Problem: Service won't start

Check Windows Event Viewer:
1. Open Event Viewer
2. Windows Logs → Application
3. Look for PostgreSQL errors
4. Common fix: Check disk space and port 5432 availability

### Problem: Port 5432 already in use

Check what's using the port:
```powershell
netstat -ano | findstr :5432
```

## 📝 Quick Reference

**PostgreSQL Directory:**
```
C:\Program Files\PostgreSQL\13\
```

**Executables:**
- psql: `C:\Program Files\PostgreSQL\13\bin\psql.exe`
- pgAdmin: Start menu → PostgreSQL 13 → pgAdmin 4

**Config Files:**
- Data directory: `C:\Program Files\PostgreSQL\13\data\`
- Main config: `postgresql.conf`
- Auth config: `pg_hba.conf`

## ✅ Next Steps After Connection Works

1. ✅ Verify database connection
2. ✅ Create `anatomy_ai` database
3. ✅ Update `.env` with correct password
4. ✅ Install API dependencies: `npm install`
5. ✅ Run migrations: `npm run prisma:migrate`
6. ✅ Seed database: `npm run prisma:seed`
7. ✅ Start API server: `npm run dev`
8. ✅ Start web app: `npm run dev` (in apps/web)

---

## 🎯 Current Status

- [x] PostgreSQL 13 installed
- [x] psql.exe found
- [ ] Service running (verify manually)
- [ ] Password configured
- [ ] anatomy_ai database created
- [ ] .env file updated with correct password
- [ ] Dependencies installed
- [ ] Migrations run
- [ ] Database seeded

**Once you complete the checklist above, your database will be ready!**
