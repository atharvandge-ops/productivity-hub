# Personal Productivity Hub

A comprehensive full-stack productivity management application built with modern web technologies. This application provides a complete solution for managing tasks, notes, goals, and categories with real-time analytics and a beautiful, responsive interface.

## 🌟 Features

### Core Functionality
- **User Authentication**: Secure JWT-based registration and login system
- **Task Management**: Complete CRUD operations with priorities, status tracking, due dates, and categories
- **Note Taking**: Rich text notes with tagging, favorites, and full-text search
- **Goal Tracking**: Progress monitoring with targets, deadlines, and completion tracking
- **Category Organization**: Custom categories with color coding for task organization
- **Analytics Dashboard**: Comprehensive statistics and productivity insights

### Advanced Features
- **Real-time Activity Feed**: Track recent actions and productivity trends
- **Progress Visualization**: Charts and progress bars for goals and task completion
- **Responsive Design**: Beautiful UI that works on desktop, tablet, and mobile
- **Search & Filtering**: Powerful search and filtering capabilities across all entities
- **Overdue Alerts**: Smart notifications for overdue tasks and goals
- **Data Persistence**: Reliable PostgreSQL database with Prisma ORM

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs, helmet, cors, rate limiting
- **Validation**: express-validator

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Zustand for global state
- **HTTP Client**: Axios with interceptors
- **Data Fetching**: React Query for server state management
- **Routing**: React Router DOM v6
- **UI Components**: Custom component library with Lucide icons
- **Notifications**: React Hot Toast

## 📁 Project Structure

```
productivity-hub/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── middleware/     # Auth & error handling
│   │   ├── types/          # TypeScript interfaces
│   │   └── server.ts       # Main server file
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── package.json
│   └── README.md
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Route components
│   │   ├── stores/         # Zustand stores
│   │   ├── services/       # API services
│   │   └── main.tsx        # App entry point
│   ├── package.json
│   └── index.html
└── README.md              # This file
```

## 🚀 Quick Start

### 📖 Complete Setup Guide
For detailed step-by-step instructions including PostgreSQL installation, see **[SETUP-GUIDE.md](./SETUP-GUIDE.md)** - this covers everything from installing prerequisites to running the application.

### ⚡ Quick Start (If you have Node.js and PostgreSQL installed)

#### Option 1: Using Docker (Easiest)
```bash
# Start database
docker-compose up -d

# Setup backend
cd backend && npm install && npm run db:generate && npm run db:migrate && npm run dev

# Setup frontend (new terminal)
cd frontend && npm install && npm run dev
```

#### Option 2: Using Startup Scripts
```bash
# Start backend & database
start-dev.bat

# Start frontend (new terminal)  
start-frontend.bat
```

#### Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Tasks API
- `GET /api/tasks` - List tasks with filtering and pagination
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `PATCH /api/tasks/:id/toggle` - Toggle task completion
- `DELETE /api/tasks/:id` - Delete task

### Notes API
- `GET /api/notes` - List notes with filtering
- `POST /api/notes` - Create new note
- `GET /api/notes/:id` - Get specific note
- `PUT /api/notes/:id` - Update note
- `PATCH /api/notes/:id/favorite` - Toggle favorite status
- `DELETE /api/notes/:id` - Delete note

### Goals API
- `GET /api/goals` - List goals
- `POST /api/goals` - Create new goal
- `GET /api/goals/:id` - Get specific goal
- `PUT /api/goals/:id` - Update goal
- `PATCH /api/goals/:id/progress` - Update progress
- `DELETE /api/goals/:id` - Delete goal

### Categories API
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Dashboard API
- `GET /api/dashboard/stats` - Get comprehensive statistics
- `GET /api/dashboard/activity` - Get recent activity feed
- `GET /api/dashboard/productivity-trends` - Get productivity trends
- `GET /api/dashboard/upcoming` - Get upcoming deadlines

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with 12 salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Configured for specific origins
- **Input Validation**: Comprehensive validation on all endpoints
- **Security Headers**: Helmet.js for security headers
- **SQL Injection Prevention**: Prisma ORM parameterized queries

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface with Tailwind CSS
- **Responsive Layout**: Works perfectly on all device sizes
- **Dark/Light Theme Ready**: Built with theme switching in mind
- **Loading States**: Smooth loading indicators and skeleton screens
- **Error Handling**: User-friendly error messages and validation
- **Toast Notifications**: Real-time feedback for user actions
- **Progressive Enhancement**: Works without JavaScript for basic features

## 📱 Responsive Design

The application is fully responsive and provides optimal experience across:
- **Desktop**: Full-featured experience with sidebar navigation
- **Tablet**: Collapsible navigation with touch-friendly interactions
- **Mobile**: Bottom navigation with swipe gestures and mobile-optimized forms

## 🚀 Deployment Options

### Backend Deployment (Choose one)

#### Option 1: Railway
1. Connect GitHub repository
2. Set environment variables
3. Deploy PostgreSQL addon
4. Automatic deployments on git push

#### Option 2: Render
1. Create new Web Service
2. Connect repository
3. Add PostgreSQL database
4. Set environment variables
5. Deploy

#### Option 3: Heroku
1. Create Heroku app
2. Add Heroku Postgres addon
3. Set config vars
4. Deploy using Heroku CLI

### Frontend Deployment (Choose one)

#### Option 1: Vercel (Recommended)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set environment variables
4. Automatic deployments

#### Option 2: Netlify
1. Connect repository
2. Build settings: `npm run build`
3. Publish directory: `dist`
4. Set environment variables

## 🔧 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://username:password@localhost:5432/productivity_hub"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.com
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend-url.com/api
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📈 Performance Features

- **Database Optimization**: Efficient queries with proper indexing
- **API Pagination**: Prevents large data transfers
- **Image Optimization**: Responsive images and lazy loading
- **Code Splitting**: Lazy-loaded routes and components
- **Caching Strategy**: React Query for smart caching
- **Bundle Optimization**: Tree shaking and minification

## 🔄 Development Workflow

1. **Feature Development**: Create feature branch
2. **Backend Changes**: Update API endpoints and database schema
3. **Frontend Changes**: Update UI components and services
4. **Testing**: Run tests for both backend and frontend
5. **Documentation**: Update API documentation
6. **Deployment**: Deploy to staging then production

## 🛡 Data Privacy & Security

- **GDPR Compliant**: User data protection and deletion capabilities
- **Secure Storage**: Encrypted passwords and secure session management
- **Data Validation**: Input sanitization and validation
- **Access Control**: Role-based access and user isolation
- **Audit Trail**: Activity logging for security monitoring

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙋‍♂️ Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation in `/docs`
- Review the API documentation

## 🎯 Future Enhancements

- [ ] Real-time collaboration
- [ ] Mobile app with React Native
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Export/import functionality
- [ ] Team workspaces
- [ ] Advanced analytics
- [ ] Automation rules
- [ ] Third-party integrations

## 📚 Documentation

- **[SETUP-GUIDE.md](./SETUP-GUIDE.md)** - Complete setup instructions from PostgreSQL installation to running the app
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment guide for Railway, Render, Vercel, Netlify
- **[QUICK-REFERENCE.md](./QUICK-REFERENCE.md)** - Handy reference for development commands and troubleshooting
- **[Backend README](./backend/README.md)** - Detailed backend API documentation

---

**Built with ❤️ for productivity enthusiasts**