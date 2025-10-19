const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');
const clientRoutes = require('./routes/client');
const registrationRoutes = require('./routes/registration');
const managerStatusRoutes = require('./routes/managerStatus');
const activityRoutes = require('./routes/activity');
const impersonationRoutes = require('./routes/impersonation');
const telecallerAssignmentRoutes = require('./routes/telecallerAssignment');
const telecallerClientsRoutes = require('./routes/telecallerClients');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const server = http.createServer(app);

// CORS configuration for production deployment
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, etc.)
        if (!origin) return callback(null, true);
        
        // Allow all origins for now (can be restricted later)
        return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-csrf-token", "Access-Control-Allow-Origin"],
    exposedHeaders: ["Content-Type", "Authorization"]
};

const io = socketIo(server, {
    cors: corsOptions
});

// Make io globally available
global.io = io;

const PORT = process.env.PORT || 10000;

// Middleware
app.use(cors(corsOptions));

// Additional CORS headers for better compatibility
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-csrf-token');
    res.header('Access-Control-Allow-Credentials', 'true');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Trust proxy for accurate IP addresses (important for Render)
app.set('trust proxy', true);

// Health check endpoint for deployment platforms
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK', 
        message: 'Red Carpet Productions API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/registration', registrationRoutes);
app.use('/api/manager', managerStatusRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/impersonation', impersonationRoutes);
app.use('/api/telecaller-assignment', telecallerAssignmentRoutes);
app.use('/api/telecaller-clients', telecallerClientsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/redcarpet_auth';

// WebSocket connection handling
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Manager joins their room for targeted notifications
    socket.on('joinManagerRoom', (managerId) => {
        socket.join(`manager_${managerId}`);
        console.log(`Manager ${managerId} joined room`);
    });

    // Handle manager status updates
    socket.on('managerStatusUpdate', (data) => {
        socket.broadcast.emit('managerStatusChanged', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log('Connected to MongoDB');
    server.listen(PORT, () => {
        console.log(`🚀 Red Carpet Productions API Server is running on port ${PORT}`);
        console.log(`📡 Health check available at: http://localhost:${PORT}/health`);
        console.log(`🔌 WebSocket server is ready for real-time updates`);
        console.log(`🌐 CORS enabled for frontend domains`);
    });
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});
