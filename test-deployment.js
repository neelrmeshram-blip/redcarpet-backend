// Simple deployment test script
// This script tests if all modules can be loaded without errors

console.log('🔍 Testing backend deployment readiness...\n');

const modules = [
    './routes/auth',
    './routes/contact',
    './routes/client',
    './routes/registration',
    './routes/managerStatus',
    './routes/activity',
    './routes/impersonation',
    './routes/telecallerAssignment',
    './routes/telecallerClients',
    './routes/dashboard'
];

let allPassed = true;

modules.forEach(modulePath => {
    try {
        require(modulePath);
        console.log(`✅ ${modulePath} - OK`);
    } catch (error) {
        console.log(`❌ ${modulePath} - ERROR: ${error.message}`);
        allPassed = false;
    }
});

console.log('\n🔍 Testing server.js...');
try {
    // Test if server.js can be loaded (but don't start the server)
    const fs = require('fs');
    const serverCode = fs.readFileSync('./server.js', 'utf8');
    
    // Basic syntax check
    new Function(serverCode);
    console.log('✅ server.js - Syntax OK');
} catch (error) {
    console.log(`❌ server.js - ERROR: ${error.message}`);
    allPassed = false;
}

console.log('\n' + '='.repeat(50));
if (allPassed) {
    console.log('🎉 All modules loaded successfully!');
    console.log('✅ Backend is ready for deployment');
} else {
    console.log('❌ Some modules failed to load');
    console.log('⚠️  Fix the errors before deploying');
}
console.log('='.repeat(50));

process.exit(allPassed ? 0 : 1);
