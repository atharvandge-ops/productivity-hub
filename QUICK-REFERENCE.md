# 🔧 Quick Reference - Development Commands

This is a handy reference for common commands during development.

## 🚀 Starting the Application

### First Time Setup
```bash
# 1. Start database (choose one)
docker-compose up -d                    # Using Docker
# OR ensure PostgreSQL is running       # Using direct PostgreSQL

# 2. Backend setup
cd backend
npm install
npm run db:generate
npm run db:migrate
npm run dev

# 3. Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Daily Development
```bash
# Start database
docker-compose up -d

# Start backend
cd backend && npm run dev

# Start frontend (new terminal)
cd frontend && npm run dev
```

## 📊 Database Commands

```bash
cd backend

# Generate Prisma client
npm run db:generate

# Create and apply migrations
npm run db:migrate

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Open database GUI
npm run db:studio

# View database schema
npx prisma db pull
```

## 🛠 Development Commands

### Backend (Express.js API)
```bash
cd backend

# Development server (auto-restart)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run with specific port
PORT=5001 npm run dev
```

### Frontend (React + Vite)
```bash
cd frontend

# Development server
npm run dev

# Development with different port
npm run dev -- --port 3001

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npx tsc --noEmit
```

## 🐳 Docker Commands

```bash
# Start database
docker-compose up -d

# Stop database
docker-compose down

# View running containers
docker ps

# View database logs
docker-compose logs postgres

# Remove database and data
docker-compose down -v
```

## 🔍 Debugging Commands

### Check Services
```bash
# Check if ports are in use
netstat -an | findstr :3000
netstat -an | findstr :5000
netstat -an | findstr :5432

# Test API health
curl http://localhost:5000/api/health

# Test database connection
cd backend && npx prisma db push
```

### View Logs
```bash
# Backend logs - check terminal running npm run dev
# Frontend logs - check browser console (F12)
# Database logs - docker-compose logs postgres
```

## 📁 Important File Locations

```
productivity-hub/
├── backend/
│   ├── .env                    # Backend environment variables
│   ├── package.json            # Backend dependencies
│   ├── prisma/schema.prisma    # Database schema
│   └── src/                    # Backend source code
├── frontend/
│   ├── .env                    # Frontend environment variables  
│   ├── package.json            # Frontend dependencies
│   └── src/                    # React source code
├── docker-compose.yml          # Database configuration
└── start-dev.bat              # Quick start script
```

## 🌐 Default URLs & Ports

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | React application |
| Backend API | http://localhost:5000 | Express.js API |
| Health Check | http://localhost:5000/api/health | API status |
| Database | localhost:5432 | PostgreSQL database |
| Prisma Studio | http://localhost:5555 | Database GUI |

## 🔑 Default Credentials

### Database (Docker setup)
- **Host**: localhost
- **Port**: 5432
- **Database**: productivity_hub
- **Username**: postgres
- **Password**: password123

### Test User Account
Create during registration or use:
- **Email**: demo@example.com
- **Password**: Demo123456

## 🚨 Common Issues & Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| Port 3000 in use | `npm run dev -- --port 3001` |
| Port 5000 in use | Change PORT in backend/.env |
| Database connection failed | `docker-compose up -d` |
| Prisma client outdated | `npm run db:generate` |
| Module not found | `npm install` |
| CORS errors | Check backend FRONTEND_URL |

## 🔄 Reset Everything

If things get messy, here's how to start fresh:

```bash
# Stop all services
docker-compose down -v

# Clean backend
cd backend
rm -rf node_modules
npm install
npm run db:generate
npm run db:migrate

# Clean frontend  
cd ../frontend
rm -rf node_modules
npm install

# Start fresh
docker-compose up -d
cd backend && npm run dev
# New terminal: cd frontend && npm run dev
```

## 📝 Environment Variables Reference

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:password123@localhost:5432/productivity_hub
JWT_SECRET=your-super-secret-key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_NODE_ENV=development
```

---

Keep this reference handy during development! 🚀