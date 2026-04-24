# 🚀 Personal Productivity Hub - Complete Setup Guide

This guide will walk you through setting up the Personal Productivity Hub application from scratch, including all prerequisites and dependencies.

## 📋 Table of Contents
1. [Prerequisites Installation](#prerequisites-installation)
2. [Database Setup](#database-setup)
3. [Project Setup](#project-setup)
4. [Running the Application](#running-the-application)
5. [Testing & Verification](#testing--verification)
6. [Troubleshooting](#troubleshooting)

---

## 🛠 Prerequisites Installation

### 1. Install Node.js

**Download & Install Node.js 18+**
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the **LTS version** (recommended)
3. Run the installer with default settings
4. **Verify installation**:
   ```bash
   node --version
   npm --version
   ```
   You should see version numbers (e.g., v18.17.0 and 9.6.7)

### 2. Install Git (if not already installed)

**Download Git**
1. Go to [git-scm.com](https://git-scm.com/download/windows)
2. Download and install with default settings
3. **Verify installation**:
   ```bash
   git --version
   ```

### 3. Choose Database Option

You have **two options** for the database. Choose the one that works best for you:

---

## 🗄 Database Setup

### Option A: PostgreSQL Direct Installation (Recommended for Production)

#### Step 1: Download PostgreSQL
1. Go to [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. Click "Download the installer"
3. Download the latest version (15.x recommended)

#### Step 2: Install PostgreSQL
1. **Run the installer**
2. **Installation settings**:
   - Installation directory: Default (`C:\Program Files\PostgreSQL\15`)
   - Data directory: Default
   - **Password**: Choose a strong password (remember this!)
   - **Port**: 5432 (default)
   - Locale: Default

#### Step 3: Add PostgreSQL to PATH
1. **Open System Properties** → **Environment Variables**
2. **Add to PATH**: `C:\Program Files\PostgreSQL\15\bin`
3. **Restart your terminal**

#### Step 4: Create Database
1. **Open Command Prompt as Administrator**
2. **Connect to PostgreSQL**:
   ```bash
   psql -U postgres
   ```
   Enter the password you set during installation

3. **Create the database**:
   ```sql
   CREATE DATABASE productivity_hub;
   \q
   ```

#### Step 5: Update Database URL
Update the `backend/.env` file:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/productivity_hub?schema=public"
```
Replace `YOUR_PASSWORD` with the password you set.

---

### Option B: Docker Setup (Easier for Development)

#### Step 1: Install Docker Desktop
1. **Download**: Go to [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/)
2. **Install** Docker Desktop for Windows
3. **Start Docker Desktop** and wait for it to fully load
4. **Verify installation**:
   ```bash
   docker --version
   docker-compose --version
   ```

#### Step 2: Start Database with Docker
The project includes a `docker-compose.yml` file for easy database setup:

```bash
# Navigate to project directory
cd C:\work\productivity-hub

# Start PostgreSQL database
docker-compose up -d

# Verify database is running
docker ps
```

The database will be available with these credentials:
- **Host**: localhost
- **Port**: 5432
- **Database**: productivity_hub
- **Username**: postgres
- **Password**: password123

---

## 📦 Project Setup

### Step 1: Navigate to Project Directory
```bash
cd C:\work\productivity-hub
```

### Step 2: Backend Setup

#### Install Backend Dependencies
```bash
cd backend
npm install
```

#### Setup Environment Variables
The `.env` file should already be configured. Verify it contains:
```env
DATABASE_URL="postgresql://postgres:password123@localhost:5432/productivity_hub?schema=public"
JWT_SECRET="productivity-hub-super-secret-jwt-key-2024-make-it-very-long-and-complex"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
BCRYPT_SALT_ROUNDS=12
```

#### Generate Prisma Client
```bash
npm run db:generate
```

#### Run Database Migrations
```bash
npm run db:migrate
```

You should see output like:
```
✔ Generated Prisma Client
Your database is now in sync with your schema.
```

### Step 3: Frontend Setup

#### Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

#### Setup Frontend Environment
```bash
# Copy environment template
copy .env.example .env
```

The `.env` file should contain:
```env
VITE_API_URL=http://localhost:5000/api
VITE_NODE_ENV=development
```

---

## 🏃‍♂️ Running the Application

### Method 1: Using Startup Scripts (Easiest)

We've created convenient startup scripts for you:

#### Start Backend & Database
```bash
# From project root
cd C:\work\productivity-hub
start-dev.bat
```

#### Start Frontend (in a new terminal)
```bash
# From project root
cd C:\work\productivity-hub
start-frontend.bat
```

### Method 2: Manual Startup

#### Terminal 1: Backend Server
```bash
cd C:\work\productivity-hub\backend
npm run dev
```

You should see:
```
🚀 Personal Productivity Hub API is running on port 5000
📱 Health check: http://localhost:5000/api/health
🌍 Environment: development
🔗 Frontend URL: http://localhost:3000
```

#### Terminal 2: Frontend Server
```bash
cd C:\work\productivity-hub\frontend
npm run dev
```

You should see:
```
  VITE v5.2.0  ready in 1234 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

---

## ✅ Testing & Verification

### 1. Access the Application
- **Frontend**: Open [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 2. Test User Registration
1. **Go to** http://localhost:3000
2. **Click** "Sign up"
3. **Create account**:
   - Name: Your Name
   - Email: test@example.com
   - Password: Test123456
4. **Submit** and verify you're redirected to the dashboard

### 3. Test Core Features
- ✅ **Dashboard**: View statistics and activity
- ✅ **Tasks**: Create, edit, complete tasks
- ✅ **Notes**: Add and manage notes
- ✅ **Goals**: Set and track goals
- ✅ **Categories**: Organize tasks by category

### 4. Verify API Endpoints
Test these URLs in your browser:
- Health Check: http://localhost:5000/api/health
- Login works without errors
- Data persists after refresh

---

## 🐛 Troubleshooting

### Common Issues & Solutions

#### 1. Database Connection Errors
**Error**: `Connection refused` or `Database does not exist`

**Solutions**:
- **PostgreSQL**: Ensure PostgreSQL service is running
  ```bash
  # Check service status
  sc query postgresql-x64-15
  ```
- **Docker**: Ensure Docker Desktop is running and database container is up
  ```bash
  docker ps
  docker-compose up -d
  ```

#### 2. Port Already in Use
**Error**: `Port 3000/5000 already in use`

**Solutions**:
```bash
# For frontend (port 3000)
npm run dev -- --port 3001

# For backend, change PORT in .env file
PORT=5001
```

#### 3. Module Not Found Errors
**Error**: `Cannot find module`

**Solutions**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install

# Or use npm ci for clean install
npm ci
```

#### 4. Prisma Client Issues
**Error**: `Prisma Client not generated`

**Solutions**:
```bash
cd backend
npm run db:generate
npm run db:migrate
```

#### 5. CORS Errors
**Error**: `Access blocked by CORS policy`

**Solutions**:
- Verify backend is running on port 5000
- Check `FRONTEND_URL` in backend `.env`
- Ensure frontend is accessing correct API URL

#### 6. Docker Issues
**Error**: `Docker daemon not running`

**Solutions**:
1. **Start Docker Desktop**
2. **Wait** for Docker to fully initialize
3. **Retry** docker commands

### Environment-Specific Issues

#### Windows-Specific
- **PowerShell Execution Policy**: Run as Administrator:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```
- **Path Issues**: Ensure PostgreSQL/Docker are in PATH

#### Network Issues
- **Firewall**: Allow Node.js and PostgreSQL through Windows Firewall
- **Antivirus**: Whitelist the project directory

---

## 📊 Verification Checklist

Before considering setup complete, verify:

- [ ] Node.js installed and working (`node --version`)
- [ ] Database running (PostgreSQL or Docker)
- [ ] Backend dependencies installed (`npm install` in backend/)
- [ ] Frontend dependencies installed (`npm install` in frontend/)
- [ ] Database migrated successfully
- [ ] Backend server starts without errors (port 5000)
- [ ] Frontend server starts without errors (port 3000)
- [ ] Can register new user account
- [ ] Can login with created account
- [ ] Dashboard loads with data
- [ ] Can create and manage tasks/notes/goals

---

## 🚀 Next Steps

Once everything is working:

1. **Explore Features**: Try all the functionality
2. **Customize**: Modify the code to suit your needs
3. **Deploy**: Follow `DEPLOYMENT.md` for production deployment
4. **Contribute**: Add new features or improvements

---

## 📞 Getting Help

If you encounter issues not covered here:

1. **Check Logs**: Look at console output for error details
2. **Database Logs**: Check PostgreSQL or Docker logs
3. **Network**: Verify ports aren't blocked
4. **Dependencies**: Ensure all versions are compatible

## 🎯 Success!

If you've completed all steps successfully, you should have:
- ✅ A fully functional productivity management application
- ✅ User authentication and data persistence
- ✅ Beautiful, responsive interface
- ✅ Complete CRUD operations for tasks, notes, goals
- ✅ Analytics dashboard with insights
- ✅ Ready for customization and deployment

**Congratulations! Your Personal Productivity Hub is ready to boost your productivity! 🎉**