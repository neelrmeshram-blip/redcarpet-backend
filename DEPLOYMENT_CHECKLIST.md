# 🚀 Deployment Checklist

## Pre-Deployment Setup

### Backend Preparation
- [ ] MongoDB Atlas cluster is set up and accessible
- [ ] Environment variables are configured in `.env`
- [ ] All dependencies are listed in `package.json`
- [ ] Server.js is configured for production (PORT=10000)
- [ ] CORS settings include placeholder for frontend URL

### Frontend Preparation
- [ ] All HTML files include `config.js` script
- [ ] API calls use `buildApiUrl()` function
- [ ] Static assets (images, CSS, JS) are properly linked
- [ ] No hardcoded localhost URLs remain

## Backend Deployment (Render)

### Step 1: Create Render Account
- [ ] Sign up at render.com
- [ ] Connect GitHub account

### Step 2: Deploy Backend
- [ ] Create new Web Service on Render
- [ ] Connect to your GitHub repository
- [ ] Configure build settings:
  ```
  Name: red-carpet-backend (or your choice)
  Root Directory: backend
  Build Command: npm install
  Start Command: npm start
  ```
- [ ] Add environment variables:
  - `MONGODB_URI`: Your MongoDB connection string
  - `PORT`: 10000
  - `NODE_ENV`: production
  - `JWT_SECRET`: Your secret key
  - `FRONTEND_URL`: (will update after frontend deployment)

### Step 3: Test Backend
- [ ] Backend deploys successfully
- [ ] Health check works: `https://your-backend.onrender.com/health`
- [ ] Note down your backend URL

## Frontend Deployment (Netlify)

### Step 1: Update API Configuration
- [ ] Open `frontend/js/config.js`
- [ ] Replace `https://your-backend-name.onrender.com` with actual Render URL
- [ ] Commit and push changes

### Step 2: Deploy Frontend
- [ ] Sign up at netlify.com
- [ ] Connect GitHub account
- [ ] Create new site from Git
- [ ] Configure build settings:
  ```
  Build command: (leave empty)
  Publish directory: frontend
  ```
- [ ] Deploy site
- [ ] Note down your Netlify URL

### Step 3: Update Backend CORS
- [ ] Open `backend/server.js`
- [ ] Replace `https://your-frontend-name.netlify.app` with actual Netlify URL
- [ ] Update environment variable `FRONTEND_URL` on Render
- [ ] Redeploy backend

## Post-Deployment Testing

### Backend Tests
- [ ] Health endpoint: `GET /health`
- [ ] Authentication: `POST /api/auth/login`
- [ ] Contact form: `POST /api/contact/submit`
- [ ] Dashboard APIs work correctly

### Frontend Tests
- [ ] Website loads correctly
- [ ] Navigation works
- [ ] Contact form submits successfully
- [ ] Login/authentication flow works
- [ ] Admin dashboard loads and functions
- [ ] Telecaller dashboard works
- [ ] Sales dashboard functions properly

### Integration Tests
- [ ] Frontend can communicate with backend
- [ ] No CORS errors in browser console
- [ ] Real-time features work (WebSocket)
- [ ] File uploads work (if applicable)

## Final Configuration

### Security Checklist
- [ ] JWT secret is secure and not exposed
- [ ] MongoDB connection uses authentication
- [ ] CORS is restricted to your domains only
- [ ] Rate limiting is active
- [ ] HTTPS is enforced

### Performance Checklist
- [ ] Images are optimized
- [ ] CSS/JS files are minified (if needed)
- [ ] Database queries are optimized
- [ ] Caching headers are set appropriately

## URLs to Update

After deployment, update these URLs in your documentation:

### Backend URL (Render)
```
Production API: https://your-actual-backend.onrender.com
Health Check: https://your-actual-backend.onrender.com/health
```

### Frontend URL (Netlify)
```
Production Site: https://your-actual-frontend.netlify.app
```

## Troubleshooting

### Common Issues
- **CORS Errors**: Check corsOptions in server.js
- **API 404 Errors**: Verify API base URL in config.js
- **Build Failures**: Check package.json dependencies
- **Environment Variables**: Ensure all required vars are set

### Debug Commands
```bash
# Test backend locally
cd backend && npm start

# Check frontend config
cat frontend/js/config.js

# Test API endpoint
curl https://your-backend.onrender.com/health
```

---

## ✅ Deployment Complete!

Once all items are checked, your Red Carpet Productions website should be fully deployed and functional on both Netlify (frontend) and Render (backend).

**Remember to:**
- Keep your environment variables secure
- Monitor your deployments for any issues
- Update DNS settings if using a custom domain
- Set up monitoring and logging for production
