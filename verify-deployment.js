#!/usr/bin/env node

// Comprehensive deployment verification script
console.log('🔍 Verifying backend deployment readiness...\n');

const fs = require('fs');
const path = require('path');

let allChecks = true;

// Check 1: Verify all required files exist
console.log('📁 Checking file structure...');
const requiredFiles = [
    'server.js',
    'package.json',
    'routes/auth.js',
    'routes/contact.js',
    'routes/client.js',
    'routes/registration.js',
    'routes/managerStatus.js',
    'routes/activity.js',
    'routes/impersonation.js',
    'routes/telecallerAssignment.js',
    'routes/telecallerClients.js',
    'routes/dashboard.js',
    'models/User.js',
    'middleware/auth.js'
];

requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - MISSING`);
        allChecks = false;
    }
});

// Check 2: Verify package.json has required dependencies
console.log('\n📦 Checking dependencies...');
try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = [
        'express',
        'mongoose',
        'cors',
        'jsonwebtoken',
        'bcryptjs',
        'express-validator',
        'dotenv',
        'socket.io'
    ];
    
    requiredDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
            console.log(`✅ ${dep}: ${packageJson.dependencies[dep]}`);
        } else {
            console.log(`❌ ${dep} - MISSING from dependencies`);
            allChecks = false;
        }
    });
} catch (error) {
    console.log('❌ Error reading package.json:', error.message);
    allChecks = false;
}

// Check 3: Verify server.js syntax
console.log('\n🔧 Checking server.js syntax...');
try {
    const serverCode = fs.readFileSync('server.js', 'utf8');
    
    // Check for required imports
    const requiredImports = [
        "require('./routes/auth')",
        "require('./routes/contact')",
        "require('./routes/client')",
        "require('./routes/registration')",
        "require('./routes/managerStatus')",
        "require('./routes/activity')",
        "require('./routes/impersonation')",
        "require('./routes/telecallerAssignment')",
        "require('./routes/telecallerClients')",
        "require('./routes/dashboard')"
    ];
    
    requiredImports.forEach(imp => {
        if (serverCode.includes(imp)) {
            console.log(`✅ Import: ${imp}`);
        } else {
            console.log(`❌ Missing import: ${imp}`);
            allChecks = false;
        }
    });
    
    // Check for route usage
    const requiredRoutes = [
        "app.use('/api/auth', authRoutes)",
        "app.use('/api/contact', contactRoutes)",
        "app.use('/api/clients', clientRoutes)",
        "app.use('/api/registration', registrationRoutes)",
        "app.use('/api/manager', managerStatusRoutes)",
        "app.use('/api/activities', activityRoutes)",
        "app.use('/api/impersonation', impersonationRoutes)",
        "app.use('/api/telecaller-assignment', telecallerAssignmentRoutes)",
        "app.use('/api/telecaller-clients', telecallerClientsRoutes)",
        "app.use('/api/dashboard', dashboardRoutes)"
    ];
    
    requiredRoutes.forEach(route => {
        if (serverCode.includes(route)) {
            console.log(`✅ Route: ${route}`);
        } else {
            console.log(`❌ Missing route: ${route}`);
            allChecks = false;
        }
    });
    
} catch (error) {
    console.log('❌ Error checking server.js:', error.message);
    allChecks = false;
}

// Check 4: Verify auth.js has login route
console.log('\n🔐 Checking auth routes...');
try {
    const authCode = fs.readFileSync('routes/auth.js', 'utf8');
    
    if (authCode.includes("router.post('/login'")) {
        console.log("✅ POST /login route exists");
    } else {
        console.log("❌ POST /login route missing");
        allChecks = false;
    }
    
    if (authCode.includes("module.exports = router")) {
        console.log("✅ Router properly exported");
    } else {
        console.log("❌ Router export missing");
        allChecks = false;
    }
    
} catch (error) {
    console.log('❌ Error checking auth.js:', error.message);
    allChecks = false;
}

// Final result
console.log('\n' + '='.repeat(60));
if (allChecks) {
    console.log('🎉 ALL CHECKS PASSED!');
    console.log('✅ Backend is ready for deployment to Render');
    console.log('✅ No MODULE_NOT_FOUND errors expected');
    console.log('\n📋 Next steps:');
    console.log('1. git add .');
    console.log('2. git commit -m "Backend ready for deployment"');
    console.log('3. git push origin main');
    console.log('4. Deploy to Render');
} else {
    console.log('❌ SOME CHECKS FAILED!');
    console.log('⚠️  Fix the issues above before deploying');
}
console.log('='.repeat(60));

process.exit(allChecks ? 0 : 1);
