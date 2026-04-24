# Deployment Guide - Personal Productivity Hub

This guide will help you deploy the Personal Productivity Hub to popular cloud platforms.

## 🚀 Recommended Deployment Stack

- **Backend**: Railway or Render (with PostgreSQL)
- **Frontend**: Vercel or Netlify
- **Database**: PostgreSQL (included with Railway/Render)

## Backend Deployment

### Option 1: Railway (Recommended)

1. **Sign up for Railway**: Go to [railway.app](https://railway.app)

2. **Create new project from GitHub**:
   - Click "New Project" > "Deploy from GitHub repo"
   - Select your productivity-hub repository
   - Choose the backend folder

3. **Add PostgreSQL database**:
   - In your project dashboard, click "New"
   - Select "Database" > "Add PostgreSQL"
   - Railway will automatically create a database

4. **Configure environment variables**:
   ```env
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=your-super-secret-jwt-key-make-it-very-long-and-complex
   JWT_EXPIRES_IN=7d
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-url.vercel.app
   PORT=5000
   ```

5. **Deploy**:
   - Railway will automatically build and deploy
   - Your API will be available at `https://yourapp.railway.app`

### Option 2: Render

1. **Sign up for Render**: Go to [render.com](https://render.com)

2. **Create PostgreSQL database**:
   - Dashboard > "New" > "PostgreSQL"
   - Choose a name and region
   - Note the connection details

3. **Create Web Service**:
   - Dashboard > "New" > "Web Service"
   - Connect your GitHub repository
   - Choose the backend folder as root directory

4. **Configure build settings**:
   ```
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

5. **Set environment variables**:
   ```env
   DATABASE_URL=your_postgres_connection_string
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-url.com
   ```

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI** (optional):
   ```bash
   npm install -g vercel
   ```

2. **Deploy via GitHub**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Select the frontend folder as root directory

3. **Configure build settings**:
   ```
   Framework Preset: Vite
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

4. **Set environment variables**:
   ```env
   VITE_API_URL=https://your-backend-url.railway.app/api
   ```

5. **Deploy**: Vercel will automatically deploy on every git push

### Option 2: Netlify

1. **Create account**: Go to [netlify.com](https://netlify.com)

2. **New site from Git**:
   - Click "New site from Git"
   - Connect your GitHub repository
   - Select the frontend folder

3. **Build settings**:
   ```
   Build command: npm run build
   Publish directory: dist
   ```

4. **Environment variables**:
   - Go to Site settings > Environment variables
   - Add `VITE_API_URL=https://your-backend-url.com/api`

## Database Setup

### Migration and Seeding

After deploying your backend, run the database migrations:

1. **Using Railway CLI**:
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login and link to your project
   railway login
   railway link
   
   # Run migrations
   railway run npm run db:migrate
   ```

2. **Using Render**:
   - Go to your web service dashboard
   - Click "Shell" tab
   - Run: `npm run db:migrate`

## Production Environment Variables

### Backend (.env in production)
```env
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=your-production-jwt-secret-make-it-very-long-and-complex
JWT_EXPIRES_IN=7d
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
PORT=5000
BCRYPT_SALT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (Environment Variables in Vercel/Netlify)
```env
VITE_API_URL=https://your-backend-domain.com/api
VITE_NODE_ENV=production
```

## Domain Setup (Optional)

### Custom Domain for Backend (Railway)
1. Go to your Railway project
2. Click on your service
3. Go to "Settings" > "Domains"
4. Add your custom domain
5. Configure DNS records as shown

### Custom Domain for Frontend (Vercel)
1. Go to your Vercel project dashboard
2. Click "Domains"
3. Add your custom domain
4. Configure DNS records

## SSL Certificates

Both Railway, Render, Vercel, and Netlify provide automatic SSL certificates. No additional configuration needed.

## Monitoring & Logs

### Railway
- View logs in the project dashboard
- Set up log drains for external monitoring

### Render
- Check logs in the service dashboard
- Set up health checks and alerts

### Vercel
- Function logs available in dashboard
- Analytics and performance monitoring built-in

## Performance Optimization

### Backend
- Enable gzip compression (built into Express)
- Use connection pooling (Prisma handles this)
- Set up proper caching headers

### Frontend
- Vite automatically optimizes bundles
- Enable PWA features for caching
- Use CDN for static assets (automatic with Vercel/Netlify)

## Security Checklist

- [ ] Environment variables set correctly
- [ ] JWT secret is long and random
- [ ] CORS configured for production domains
- [ ] Rate limiting enabled
- [ ] Database connection uses SSL
- [ ] API endpoints use HTTPS
- [ ] No sensitive data in client-side code

## Backup Strategy

### Database Backups
- **Railway**: Automatic daily backups
- **Render**: Manual backups via dashboard
- Consider additional backup solutions for critical data

## Troubleshooting

### Common Issues

1. **Database connection errors**:
   - Check DATABASE_URL format
   - Ensure database is running
   - Verify network connectivity

2. **CORS errors**:
   - Update FRONTEND_URL in backend env
   - Check domain spelling and protocol (https/http)

3. **Build failures**:
   - Check Node.js version compatibility
   - Verify all dependencies are in package.json
   - Review build logs for specific errors

4. **Environment variable issues**:
   - Ensure all required vars are set
   - Check for typos in variable names
   - Restart services after env changes

### Getting Help

1. Check platform-specific documentation
2. Review application logs
3. Test API endpoints directly
4. Verify database connectivity

## Cost Estimation

### Free Tier Limits
- **Railway**: $5 credit monthly, pay-as-you-go
- **Render**: 750 hours/month free web service
- **Vercel**: 100GB bandwidth, unlimited static sites
- **Netlify**: 300 build minutes, 100GB bandwidth

### Scaling Considerations
- Monitor usage and upgrade plans as needed
- Consider database connection limits
- Plan for traffic growth

---

This deployment guide should get your Personal Productivity Hub running in production. Choose the platforms that best fit your needs and budget.