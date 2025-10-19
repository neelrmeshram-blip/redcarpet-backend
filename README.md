# 🚀 Red Carpet Productions Backend

## Overview
Authentication and API backend for Red Carpet Productions website, built with Express.js, MongoDB, and Socket.IO.

## ✅ Deployment Status
**READY FOR DEPLOYMENT** - All modules verified and deployment-safe fallbacks implemented.

## 🏗️ Project Structure
```
backend/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore rules
├── routes/               # API route handlers
│   ├── auth.js          # Authentication routes
│   ├── contact.js       # Contact form routes
│   ├── client.js        # Client management
│   ├── registration.js  # Registration handling
│   ├── managerStatus.js # Manager status tracking
│   ├── activity.js      # Activity logging
│   ├── impersonation.js # Admin impersonation
│   ├── telecallerAssignment.js # Telecaller assignments
│   ├── telecallerClients.js    # Telecaller client management
│   └── dashboard.js     # Dashboard statistics
├── models/              # MongoDB schemas
│   ├── User.js         # User model
│   ├── Client.js       # Client model
│   ├── Contact.js      # Contact model
│   ├── Registration.js # Registration model
│   └── ...             # Other models
├── middleware/          # Express middleware
│   ├── auth.js         # JWT authentication
│   ├── csrf.js         # CSRF protection
│   └── rateLimiter.js  # Rate limiting
└── verification/        # Deployment tools
    ├── verify-deployment.js # Comprehensive verification
    └── test-deployment.js   # Module loading test
```

## 🔧 Environment Variables
Create a `.env` file with these variables:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/redcarpet_auth

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key

# Server
PORT=10000
NODE_ENV=production

# Frontend URL (for CORS)
FRONTEND_URL=https://your-frontend-domain.netlify.app
```

## 📦 Installation & Setup

### Local Development
```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your values

# Start development server
npm run dev

# Or start production server
npm start
```

### Deployment Verification
```bash
# Verify all modules and structure
npm run verify

# Test module loading
npm run test-deploy
```

## 🚀 Deployment to Render

### Prerequisites
1. ✅ All files present and verified
2. ✅ Environment variables configured
3. ✅ MongoDB database accessible
4. ✅ No MODULE_NOT_FOUND errors

### Steps
1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Backend ready for deployment"
   git push origin main
   ```

2. **Configure Render:**
   - Connect GitHub repository
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add environment variables

3. **Deploy:**
   - Render will auto-deploy from main branch
   - Monitor logs for successful startup

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/verify` - Token verification
- `GET /api/auth/profile` - User profile
- `POST /api/auth/logout` - User logout

### Contact & Registration
- `POST /api/contact/submit` - Contact form submission
- `POST /api/registration/submit` - Model registration

### Client Management
- `GET /api/clients` - List clients
- `POST /api/clients` - Create client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Dashboard & Statistics
- `GET /api/dashboard/admin/stats` - Admin dashboard stats
- `GET /api/dashboard/sales/stats` - Sales dashboard stats
- `GET /api/dashboard/telecaller/stats` - Telecaller dashboard stats

### Manager & Telecaller
- `GET /api/manager/status` - Manager online status
- `POST /api/manager/toggle` - Toggle manager status
- `GET /api/telecaller-clients/my-clients` - Assigned clients
- `POST /api/telecaller-clients/clients/:id/remarks` - Add client remarks

## 🛡️ Security Features
- JWT token authentication
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Input validation
- SQL injection prevention

## 🔄 Real-time Features
- WebSocket support with Socket.IO
- Real-time manager status updates
- Live client assignment notifications

## 🧪 Testing
```bash
# Run deployment verification
npm run verify

# Test all module imports
npm run test-deploy

# Health check endpoint
curl https://your-backend-url.onrender.com/health
```

## 📊 Monitoring
- Health check endpoint: `/health`
- Comprehensive error logging
- Request/response logging
- Performance monitoring ready

## 🔧 Troubleshooting

### Common Issues
1. **MODULE_NOT_FOUND**: Run `npm run verify` to check all files
2. **Database Connection**: Verify MONGODB_URI in environment
3. **CORS Errors**: Check FRONTEND_URL configuration
4. **JWT Errors**: Verify JWT_SECRET is set

### Deployment Logs
Monitor Render deployment logs for:
- ✅ "Connected to MongoDB"
- ✅ "Red Carpet Productions API Server is running"
- ✅ "CORS enabled for frontend domains"

## 📞 Support
For deployment issues, check:
1. Render service logs
2. Environment variable configuration
3. MongoDB connection status
4. GitHub repository sync

---

**Status**: ✅ **DEPLOYMENT READY**  
**Last Verified**: $(date)  
**All Modules**: ✅ **VERIFIED**
