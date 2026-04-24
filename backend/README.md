# Personal Productivity Hub - Backend

A comprehensive Node.js/Express backend for the Personal Productivity Hub application with TypeScript, Prisma ORM, and PostgreSQL.

## Features

- **User Authentication**: JWT-based authentication with bcrypt password hashing
- **Task Management**: Full CRUD operations with priorities, categories, and status tracking
- **Note Taking**: Rich note-taking system with tags and favorites
- **Goal Tracking**: Goal management with progress tracking and deadlines
- **Categories**: Organize tasks with custom categories and colors
- **Dashboard Analytics**: Comprehensive statistics and productivity insights
- **Real-time Activity**: Recent activity feeds and productivity trends
- **Security**: Rate limiting, CORS, helmet security headers
- **Validation**: Input validation with express-validator
- **Error Handling**: Centralized error handling with detailed responses

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit
- **Logging**: morgan

## Database Schema

### User
- Authentication and profile information
- Relationships to all other entities

### Task
- Title, description, priority (LOW/MEDIUM/HIGH/URGENT)
- Status (TODO/IN_PROGRESS/REVIEW/DONE)
- Due dates, completion tracking, tags
- Category assignment

### Note
- Title, content, tags
- Favorite marking
- Full-text search capabilities

### Goal
- Title, description, target values
- Progress tracking with current/target
- Deadline management
- Auto-completion when target reached

### Category
- Custom organization for tasks
- Color coding support
- Usage statistics

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `GET /me` - Get current user profile
- `PUT /profile` - Update user profile

### Tasks (`/api/tasks`)
- `GET /` - Get tasks with filtering and pagination
- `GET /:id` - Get single task
- `POST /` - Create new task
- `PUT /:id` - Update task
- `PATCH /:id/toggle` - Toggle completion status
- `DELETE /:id` - Delete single task
- `DELETE /` - Delete multiple tasks

### Notes (`/api/notes`)
- `GET /` - Get notes with filtering and pagination
- `GET /tags` - Get all unique tags
- `GET /:id` - Get single note
- `POST /` - Create new note
- `PUT /:id` - Update note
- `PATCH /:id/favorite` - Toggle favorite status
- `DELETE /:id` - Delete single note
- `DELETE /` - Delete multiple notes

### Goals (`/api/goals`)
- `GET /` - Get goals with filtering and pagination
- `GET /:id` - Get single goal
- `POST /` - Create new goal
- `PUT /:id` - Update goal
- `PATCH /:id/progress` - Update progress
- `PATCH /:id/toggle` - Toggle completion status
- `DELETE /:id` - Delete goal

### Categories (`/api/categories`)
- `GET /` - Get all categories
- `GET /stats` - Get category statistics
- `GET /:id` - Get single category with tasks
- `POST /` - Create new category
- `PUT /:id` - Update category
- `DELETE /:id` - Delete category (if no tasks)
- `DELETE /:id/force` - Force delete (unassign tasks)

### Dashboard (`/api/dashboard`)
- `GET /stats` - Comprehensive statistics
- `GET /activity` - Recent activity feed
- `GET /productivity-trends` - Productivity trends over time
- `GET /upcoming` - Upcoming deadlines and due items

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Database Setup
Ensure PostgreSQL is running and create a database:
```sql
CREATE DATABASE productivity_hub;
```

### 3. Environment Configuration
Create a `.env` file:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/productivity_hub?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
BCRYPT_SALT_ROUNDS=12
```

### 4. Database Migration
```bash
npm run db:generate
npm run db:migrate
```

### 5. Run Development Server
```bash
npm run dev
```

### 6. Production Build
```bash
npm run build
npm start
```

## Development Scripts

- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database (if seed script exists)

## API Response Format

All API responses follow this format:
```json
{
  "success": boolean,
  "message": string,
  "data": any, // Optional
  "errors": array // Optional, for validation errors
}
```

### Pagination Response
```json
{
  "success": true,
  "message": "Items retrieved successfully",
  "data": {
    "items": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 100,
      "itemsPerPage": 20,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

## Authentication

Include JWT token in Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Error Handling

The API includes comprehensive error handling:
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (invalid/missing token)
- **404**: Not Found (resource not found)
- **500**: Internal Server Error

## Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configured for frontend domain
- **Helmet**: Security headers
- **Input Validation**: All endpoints validated
- **Password Security**: bcrypt with 12 salt rounds
- **JWT Security**: Secure token generation and validation

## Database Relationships

```
User (1) -> (*) Task
User (1) -> (*) Note  
User (1) -> (*) Goal
User (1) -> (*) Category
Category (1) -> (*) Task
```

## Performance Considerations

- Database queries optimized with proper indexing
- Pagination implemented for large datasets
- Efficient relationship loading with Prisma
- Connection pooling handled by Prisma

## Deployment

The backend is ready for deployment on platforms like:
- **Railway**: PostgreSQL + Node.js
- **Render**: Database + Web Service
- **Heroku**: Postgres addon + Node.js dyno
- **DigitalOcean**: App Platform
- **AWS**: RDS + Elastic Beanstalk

Make sure to:
1. Set production environment variables
2. Configure database connection
3. Set `NODE_ENV=production`
4. Update CORS settings for production frontend URL