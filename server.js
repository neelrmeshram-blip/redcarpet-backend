const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
require('dotenv').config();

// Client Schema for MongoDB
const clientSchema = new mongoose.Schema({
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    phone: { type: String },
    age: { type: Number },
    email: { type: String },
    address: { type: String },
    location: { type: String },
    remark: { type: String },
    shootDate: { type: Date },
    status: { type: String, default: 'Not Done' },
    amount: { type: Number },
    assignedTelecaller: { type: String },
    createdBy: { type: String, default: 'Sales Manager' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Client = mongoose.model('Client', clientSchema);

// Sales Manager Schema for status tracking
const salesManagerSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    isOnline: { type: Boolean, default: false },
    lastStatusChange: { type: Date, default: Date.now },
    totalClientsHandled: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const SalesManager = mongoose.model('SalesManager', salesManagerSchema);

const app = express();
const server = http.createServer(app);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'redcarpet_jwt_secret_key_2025';

// Initialize WebSocket (will be configured with CORS options below)
let io;

// Try to load routes, but provide fallbacks if they don't exist
let authRoutes, contactRoutes, clientRoutes, registrationRoutes;
let managerStatusRoutes, activityRoutes, impersonationRoutes;
let telecallerAssignmentRoutes, telecallerClientsRoutes, dashboardRoutes;

try {
    authRoutes = require('./routes/auth');
    console.log('✅ Loaded routes/auth.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/auth.js, using fallback');
    authRoutes = createFallbackAuthRoutes();
}

try {
    contactRoutes = require('./routes/contact');
    console.log('✅ Loaded routes/contact.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/contact.js, using fallback');
    contactRoutes = createFallbackContactRoutes();
}

try {
    clientRoutes = require('./routes/client');
    console.log('✅ Loaded routes/client.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/client.js, using fallback');
    clientRoutes = createFallbackClientRoutes();
}

try {
    registrationRoutes = require('./routes/registration');
    console.log('✅ Loaded routes/registration.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/registration.js, using fallback');
    registrationRoutes = createFallbackRegistrationRoutes();
}

try {
    managerStatusRoutes = require('./routes/managerStatus');
    console.log('✅ Loaded routes/managerStatus.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/managerStatus.js, using fallback');
    managerStatusRoutes = createFallbackManagerStatusRoutes();
}

try {
    activityRoutes = require('./routes/activity');
    console.log('✅ Loaded routes/activity.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/activity.js, using fallback');
    activityRoutes = createFallbackActivityRoutes();
}

try {
    impersonationRoutes = require('./routes/impersonation');
    console.log('✅ Loaded routes/impersonation.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/impersonation.js, using fallback');
    impersonationRoutes = createFallbackImpersonationRoutes();
}

try {
    telecallerAssignmentRoutes = require('./routes/telecallerAssignment');
    console.log('✅ Loaded routes/telecallerAssignment.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/telecallerAssignment.js, using fallback');
    telecallerAssignmentRoutes = createFallbackTelecallerAssignmentRoutes();
}

try {
    telecallerClientsRoutes = require('./routes/telecallerClients');
    console.log('✅ Loaded routes/telecallerClients.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/telecallerClients.js, using fallback');
    telecallerClientsRoutes = createFallbackTelecallerClientsRoutes();
}

try {
    dashboardRoutes = require('./routes/dashboard');
    console.log('✅ Loaded routes/dashboard.js');
} catch (error) {
    console.warn('⚠️  Could not load routes/dashboard.js, using fallback');
    dashboardRoutes = createFallbackDashboardRoutes();
}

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

// Initialize WebSocket with CORS settings
io = socketIo(server, {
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
        timestamp: new Date().toISOString(),
        mode: 'fallback-routes-enabled'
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
        console.log(`⚠️  Running with fallback routes (some route files missing)`);
    });
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
});

// In-memory database for client assignments (fallback mode)
global.assignedClients = [];
global.clientAssignments = {};

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// FALLBACK ROUTE FUNCTIONS
function createFallbackAuthRoutes() {
    const router = express.Router();
    
    // Login route
    router.post('/login', [
        body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
        body('password').notEmpty().withMessage('Password is required')
    ], async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: errors.array()
                });
            }

            const { email, password } = req.body;
            
            // Predefined user authentication with specific credentials
            if (email && password) {
                // Predefined users with their exact credentials
                const predefinedUsers = {
                    // Admin
                    'admin@redcarpet.com': {
                        password: 'Admin2025@123',
                        role: 'Admin',
                        name: 'Admin User'
                    },
                    
                    // Sales Managers
                    'pratigyaan@redcarpet.com': {
                        password: 'Pratigyaan2025@123',
                        role: 'Sales Manager',
                        name: 'Pratigyaan'
                    },
                    'vaibhav@redcarpet.com': {
                        password: 'Vaibhav2025@123',
                        role: 'Sales Manager',
                        name: 'Vaibhav'
                    },
                    
                    // Telecallers
                    'kiran@redcarpet.com': {
                        password: 'Kiran2025@123',
                        role: 'Telecaller',
                        name: 'Kiran'
                    },
                    'preeti@redcarpet.com': {
                        password: 'Preeti2025@123',
                        role: 'Telecaller',
                        name: 'Preeti'
                    },
                    'saddhicha@redcarpet.com': {
                        password: 'Saddhicha@123',
                        role: 'Telecaller',
                        name: 'Saddhicha'
                    },
                    'aarti@redcarpet.com': {
                        password: 'Aarti2025@123',
                        role: 'Telecaller',
                        name: 'Aarti'
                    }
                };

                const user = predefinedUsers[email.toLowerCase()];
                
                // Check if user exists and password matches
                if (user && user.password === password) {
                    const role = user.role;
                    const name = user.name;

                    const token = jwt.sign(
                        { 
                            email: email,
                            role: role,
                            name: name
                        },
                        process.env.JWT_SECRET || 'fallback-secret-key',
                        { expiresIn: '24h' }
                    );

                    return res.json({
                        success: true,
                        message: `Login successful as ${role}`,
                        token: token,
                        user: {
                            email: email,
                            name: name,
                            role: role
                        }
                    });
                }
            }
            
            res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });

        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during login'
            });
        }
    });

    // Register route
    router.post('/register', [
        body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
        body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    ], async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: errors.array()
                });
            }

            const { name, email, password, role } = req.body;
            
            res.status(201).json({
                success: true,
                message: 'Registration successful (fallback mode)',
                user: {
                    name: name,
                    email: email,
                    role: role || 'Admin'
                }
            });

        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during registration'
            });
        }
    });

    // Verify route
    router.get('/verify', (req, res) => {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token provided'
            });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
            
            res.json({
                success: true,
                user: {
                    email: decoded.email,
                    name: 'Test User',
                    role: decoded.role || 'Admin'
                }
            });

        } catch (error) {
            res.status(401).json({
                success: false,
                message: 'Invalid token'
            });
        }
    });

    return router;
}

function createFallbackContactRoutes() {
    const router = express.Router();
    
    router.post('/submit', (req, res) => {
        res.json({
            success: true,
            message: 'Contact form submitted successfully (fallback mode)'
        });
    });
    
    return router;
}

function createFallbackClientRoutes() {
    const router = express.Router();
    
    // Get all clients from MongoDB
    router.get('/', async (req, res) => {
        try {
            const clients = await Client.find().sort({ createdAt: -1 });
            
            console.log(`📋 Fetched ${clients.length} clients from MongoDB`);
            
            res.json({
                success: true,
                clients: clients,
                totalClients: clients.length,
                message: `Found ${clients.length} clients`
            });
        } catch (error) {
            console.error('Error fetching clients:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching clients from database'
            });
        }
    });
    
    // Create new client in MongoDB
    router.post('/', async (req, res) => {
        try {
            const { 
                name, 
                mobile, 
                phone, 
                age, 
                email, 
                address, 
                location, 
                remark, 
                shootDate, 
                status, 
                amount 
            } = req.body;

            // Validate required fields
            if (!name || (!mobile && !phone)) {
                return res.status(400).json({
                    success: false,
                    message: 'Name and mobile number are required'
                });
            }

            const clientData = {
                name: name,
                mobile: mobile || phone,
                phone: mobile || phone, // Keep both for compatibility
                age: age || null,
                email: email || '',
                address: address || location || '',
                location: address || location || '', // Keep both for compatibility
                remark: remark || '',
                shootDate: shootDate ? new Date(shootDate) : null,
                status: status || 'Not Done',
                amount: amount || null,
                assignedTelecaller: null,
                createdBy: 'Sales Manager'
            };

            // Save to MongoDB
            const newClient = new Client(clientData);
            const savedClient = await newClient.save();

            console.log(`✅ New client saved to MongoDB: ${savedClient.name} (${savedClient.mobile}) by Sales Manager`);

            res.json({
                success: true,
                client: savedClient,
                message: 'Client created and saved successfully'
            });

        } catch (error) {
            console.error('Error creating client:', error);
            
            if (error.name === 'ValidationError') {
                return res.status(400).json({
                    success: false,
                    message: 'Validation error: ' + error.message
                });
            }

            res.status(500).json({
                success: false,
                message: 'Server error while creating client'
            });
        }
    });

    // Update client in MongoDB
    router.put('/:id', async (req, res) => {
        try {
            const clientId = req.params.id;
            const { 
                name, 
                mobile, 
                phone, 
                age, 
                email, 
                address, 
                location, 
                remark, 
                shootDate, 
                status, 
                amount 
            } = req.body;

            // Validate required fields
            if (!name || (!mobile && !phone)) {
                return res.status(400).json({
                    success: false,
                    message: 'Name and mobile number are required'
                });
            }

            const updateData = {
                name: name,
                mobile: mobile || phone,
                phone: mobile || phone,
                age: age || null,
                email: email || '',
                address: address || location || '',
                location: address || location || '',
                remark: remark || '',
                shootDate: shootDate ? new Date(shootDate) : null,
                status: status || 'Not Done',
                amount: amount || null,
                updatedAt: new Date()
            };

            // Update in MongoDB
            const updatedClient = await Client.findByIdAndUpdate(
                clientId, 
                updateData, 
                { new: true, runValidators: true }
            );

            if (!updatedClient) {
                return res.status(404).json({
                    success: false,
                    message: 'Client not found'
                });
            }

            console.log(`✅ Client updated in MongoDB: ${updatedClient.name} (${updatedClient.mobile})`);

            res.json({
                success: true,
                client: updatedClient,
                message: 'Client updated successfully'
            });

        } catch (error) {
            console.error('Error updating client:', error);
            
            if (error.name === 'ValidationError') {
                return res.status(400).json({
                    success: false,
                    message: 'Validation error: ' + error.message
                });
            }

            if (error.name === 'CastError') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid client ID format'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Server error while updating client'
            });
        }
    });

    // Delete client from MongoDB
    router.delete('/:id', async (req, res) => {
        try {
            const clientId = req.params.id;
            
            const deletedClient = await Client.findByIdAndDelete(clientId);
            
            if (!deletedClient) {
                return res.status(404).json({
                    success: false,
                    message: 'Client not found'
                });
            }

            console.log(`✅ Client deleted from MongoDB: ${deletedClient.name} (${deletedClient.mobile})`);

            res.json({
                success: true,
                message: 'Client deleted successfully'
            });

        } catch (error) {
            console.error('Error deleting client:', error);
            
            if (error.name === 'CastError') {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid client ID format'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Server error while deleting client'
            });
        }
    });

    // Get unassigned clients
    router.get('/unassigned', (req, res) => {
        const unassignedClients = [
            {
                _id: 'client001',
                name: 'Rajesh Kumar',
                phone: '9876543210',
                location: 'Mumbai',
                age: 28
            },
            {
                _id: 'client003',
                name: 'Amit Sharma',
                phone: '7654321098',
                location: 'Bangalore',
                age: 32
            }
        ];

        res.json({
            success: true,
            clients: unassignedClients,
            message: 'Unassigned clients (fallback mode)'
        });
    });
    
    return router;
}

function createFallbackRegistrationRoutes() {
    const router = express.Router();
    
    router.post('/submit', (req, res) => {
        res.json({
            success: true,
            message: 'Registration submitted successfully (fallback mode)'
        });
    });
    
    return router;
}

function createFallbackManagerStatusRoutes() {
    const router = express.Router();
    
    // Get current sales manager status
    router.get('/status', async (req, res) => {
        try {
            // Extract email from JWT token
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'No token provided'
                });
            }

            const decoded = jwt.verify(token, JWT_SECRET);
            const managerEmail = decoded.email;

            // Find or create sales manager record
            let manager = await SalesManager.findOne({ email: managerEmail });
            if (!manager) {
                manager = new SalesManager({
                    email: managerEmail,
                    name: decoded.name || 'Sales Manager',
                    isOnline: false
                });
                await manager.save();
            }

            res.json({
                success: true,
                data: {
                    isOnline: manager.isOnline,
                    lastStatusChange: manager.lastStatusChange,
                    totalClientsHandled: manager.totalClientsHandled
                },
                message: 'Manager status retrieved successfully'
            });

        } catch (error) {
            console.error('Error getting manager status:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving manager status'
            });
        }
    });

    // Toggle sales manager online/offline status
    router.post('/toggle', async (req, res) => {
        try {
            // Extract email from JWT token
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'No token provided'
                });
            }

            const decoded = jwt.verify(token, JWT_SECRET);
            const managerEmail = decoded.email;

            // Find or create sales manager record
            let manager = await SalesManager.findOne({ email: managerEmail });
            if (!manager) {
                manager = new SalesManager({
                    email: managerEmail,
                    name: decoded.name || 'Sales Manager',
                    isOnline: false
                });
            }

            // Toggle status
            manager.isOnline = !manager.isOnline;
            manager.lastStatusChange = new Date();
            manager.updatedAt = new Date();

            await manager.save();

            console.log(`✅ Sales Manager ${manager.name} (${manager.email}) is now ${manager.isOnline ? 'ONLINE' : 'OFFLINE'}`);

            // Emit real-time status update
            if (global.io) {
                global.io.emit('managerStatusChanged', {
                    managerId: manager._id,
                    email: manager.email,
                    name: manager.name,
                    isOnline: manager.isOnline,
                    timestamp: manager.lastStatusChange
                });
            }

            res.json({
                success: true,
                data: {
                    isOnline: manager.isOnline,
                    lastStatusChange: manager.lastStatusChange,
                    totalClientsHandled: manager.totalClientsHandled
                },
                message: `Status changed to ${manager.isOnline ? 'Online' : 'Offline'}`
            });

        } catch (error) {
            console.error('Error toggling manager status:', error);
            
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid token'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Error updating manager status'
            });
        }
    });

    // Get all sales managers status (for admin dashboard)
    router.get('/all', async (req, res) => {
        try {
            const managers = await SalesManager.find().sort({ name: 1 });
            
            res.json({
                success: true,
                data: managers,
                message: `Found ${managers.length} sales managers`
            });

        } catch (error) {
            console.error('Error getting all managers status:', error);
            res.status(500).json({
                success: false,
                message: 'Error retrieving managers status'
            });
        }
    });
    
    return router;
}

function createFallbackActivityRoutes() {
    const router = express.Router();
    
    router.get('/', (req, res) => {
        res.json({
            success: true,
            activities: [],
            message: 'Activities endpoint (fallback mode)'
        });
    });
    
    return router;
}

function createFallbackImpersonationRoutes() {
    const router = express.Router();
    
    router.post('/start', (req, res) => {
        res.json({
            success: true,
            message: 'Impersonation started (fallback mode)'
        });
    });
    
    return router;
}

function createFallbackTelecallerAssignmentRoutes() {
    const router = express.Router();
    
    // Get all telecallers for admin dashboard
    router.get('/telecallers', (req, res) => {
        const mockTelecallers = [
            {
                _id: 'tele001',
                name: 'Kiran',
                email: 'kiran@redcarpet.com',
                assignedClientsCount: 15,
                lastAssignmentTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                statusBreakdown: {
                    'Interested': 6,
                    'Follow-up': 7,
                    'Converted': 2,
                    'Not Interested': 0
                }
            },
            {
                _id: 'tele002',
                name: 'Preeti',
                email: 'preeti@redcarpet.com',
                assignedClientsCount: 12,
                lastAssignmentTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
                statusBreakdown: {
                    'Interested': 4,
                    'Follow-up': 6,
                    'Converted': 1,
                    'Not Interested': 1
                }
            },
            {
                _id: 'tele003',
                name: 'Saddhicha',
                email: 'saddhicha@redcarpet.com',
                assignedClientsCount: 18,
                lastAssignmentTime: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                statusBreakdown: {
                    'Interested': 8,
                    'Follow-up': 8,
                    'Converted': 1,
                    'Not Interested': 1
                }
            },
            {
                _id: 'tele004',
                name: 'Aarti',
                email: 'aarti@redcarpet.com',
                assignedClientsCount: 10,
                lastAssignmentTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
                statusBreakdown: {
                    'Interested': 4,
                    'Follow-up': 5,
                    'Converted': 1,
                    'Not Interested': 0
                }
            }
        ];

        res.json({
            success: true,
            telecallers: mockTelecallers,
            message: 'Telecallers data (fallback mode)'
        });
    });

    // Get telecaller assignment statistics
    router.get('/stats', (req, res) => {
        const mockStats = {
            overall: {
                totalTelecallers: 4,
                totalClients: 55,
                statusDistribution: {
                    'INTERESTED': 22,
                    'FOLLOW_UP': 26,
                    'CONVERTED': 5,
                    'NOT_INTERESTED': 2
                }
            },
            admin: {
                todayAssigned: 12
            }
        };

        res.json({
            success: true,
            stats: mockStats,
            message: 'Telecaller stats (fallback mode)'
        });
    });

    // Get general assignments
    router.get('/', (req, res) => {
        res.json({
            success: true,
            assignments: [],
            message: 'Telecaller assignments (fallback mode)'
        });
    });

    // Assign clients to telecaller
    router.post('/assign', (req, res) => {
        try {
            const { telecallerId, clientIds, clients } = req.body;
            
            if (!telecallerId || !clientIds || !Array.isArray(clientIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid assignment data'
                });
            }

            // Find telecaller info
            const telecallers = [
                { _id: 'tele001', name: 'Kiran', email: 'kiran@redcarpet.com' },
                { _id: 'tele002', name: 'Preeti', email: 'preeti@redcarpet.com' },
                { _id: 'tele003', name: 'Saddhicha', email: 'saddhicha@redcarpet.com' },
                { _id: 'tele004', name: 'Aarti', email: 'aarti@redcarpet.com' }
            ];
            
            const telecaller = telecallers.find(t => t._id === telecallerId);
            if (!telecaller) {
                return res.status(404).json({
                    success: false,
                    message: 'Telecaller not found'
                });
            }

            // Initialize telecaller's client list if not exists
            if (!global.clientAssignments[telecaller.email]) {
                global.clientAssignments[telecaller.email] = [];
            }

            // Process each client assignment
            const assignedClients = [];
            clientIds.forEach((clientId, index) => {
                const clientData = clients && clients[index] ? clients[index] : {
                    name: `Client ${Date.now()}_${index}`,
                    phone: `98765432${10 + index}`,
                    location: 'Mumbai',
                    age: 25 + index
                };

                const assignedClient = {
                    _id: clientId || `client_${Date.now()}_${index}`,
                    clientName: clientData.name,
                    clientNumber: clientData.phone,
                    clientLocation: clientData.location || 'Not specified',
                    age: clientData.age || null,
                    status: 'ASSIGNED',
                    assignedAt: new Date(),
                    assignedDate: new Date(),
                    assignedBy: 'Admin',
                    telecallerEmail: telecaller.email,
                    telecallerName: telecaller.name,
                    remarks: '',
                    lastContactDate: null,
                    followUpDate: null,
                    // Also keep original format for compatibility
                    name: clientData.name,
                    phone: clientData.phone,
                    location: clientData.location || 'Not specified'
                };

                // Add to telecaller's client list
                global.clientAssignments[telecaller.email].push(assignedClient);
                assignedClients.push(assignedClient);

                // Also add to global assigned clients list
                global.assignedClients.push(assignedClient);
            });

            console.log(`✅ Assigned ${assignedClients.length} clients to ${telecaller.name} (${telecaller.email})`);
            console.log(`📊 Total clients for ${telecaller.email}: ${global.clientAssignments[telecaller.email].length}`);

            res.json({
                success: true,
                message: `Successfully assigned ${assignedClients.length} clients to ${telecaller.name}`,
                assigned: assignedClients.length,
                assignedCount: assignedClients.length,
                telecaller: {
                    name: telecaller.name,
                    email: telecaller.email
                },
                assignedClients: assignedClients
            });

        } catch (error) {
            console.error('Assignment error:', error);
            res.status(500).json({
                success: false,
                message: 'Error assigning clients'
            });
        }
    });
    
    return router;
}

function createFallbackTelecallerClientsRoutes() {
    const router = express.Router();
    
    // Get assigned clients for the logged-in telecaller
    router.get('/my-clients', (req, res) => {
        try {
            // Extract email from JWT token
            const token = req.header('Authorization')?.replace('Bearer ', '');
            
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: 'No token provided'
                });
            }

            let telecallerEmail;
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
                telecallerEmail = decoded.email;
            } catch (error) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid token'
                });
            }

            // Get assigned clients for this telecaller
            const assignedClients = global.clientAssignments[telecallerEmail] || [];
            
            console.log(`📋 Fetching clients for ${telecallerEmail}: ${assignedClients.length} clients found`);

            res.json({
                success: true,
                clients: assignedClients,
                totalClients: assignedClients.length,
                telecallerEmail: telecallerEmail,
                message: assignedClients.length > 0 
                    ? `Found ${assignedClients.length} assigned clients` 
                    : 'No clients assigned yet'
            });

        } catch (error) {
            console.error('Error fetching telecaller clients:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching assigned clients'
            });
        }
    });

    // Update client status (for telecaller to update client progress)
    router.put('/update-client/:clientId', (req, res) => {
        try {
            const { clientId } = req.params;
            const { status, remarks, followUpDate } = req.body;
            
            // Extract telecaller email from token
            const token = req.header('Authorization')?.replace('Bearer ', '');
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
            const telecallerEmail = decoded.email;

            // Find and update the client
            const telecallerClients = global.clientAssignments[telecallerEmail] || [];
            const clientIndex = telecallerClients.findIndex(c => c._id === clientId);
            
            if (clientIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Client not found'
                });
            }

            // Update client data
            telecallerClients[clientIndex].status = status || telecallerClients[clientIndex].status;
            telecallerClients[clientIndex].remarks = remarks || telecallerClients[clientIndex].remarks;
            telecallerClients[clientIndex].lastContactDate = new Date();
            telecallerClients[clientIndex].followUpDate = followUpDate ? new Date(followUpDate) : telecallerClients[clientIndex].followUpDate;

            console.log(`📝 Updated client ${clientId} for ${telecallerEmail}: status=${status}`);

            res.json({
                success: true,
                message: 'Client updated successfully',
                client: telecallerClients[clientIndex]
            });

        } catch (error) {
            console.error('Error updating client:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating client'
            });
        }
    });
    
    return router;
}

function createFallbackDashboardRoutes() {
    const router = express.Router();
    
    router.get('/admin/stats', (req, res) => {
        res.json({
            success: true,
            stats: {
                totalClients: 0,
                totalUsers: 0,
                totalRegistrations: 0
            },
            message: 'Dashboard stats (fallback mode)'
        });
    });
    
    router.get('/sales/stats', (req, res) => {
        res.json({
            success: true,
            stats: {
                totalSales: 0,
                monthlyRevenue: 0
            },
            message: 'Sales stats (fallback mode)'
        });
    });
    
    router.get('/telecaller/stats', (req, res) => {
        res.json({
            success: true,
            stats: {
                assignedClients: 0,
                completedCalls: 0
            },
            message: 'Telecaller stats (fallback mode)'
        });
    });
    
    return router;
}
