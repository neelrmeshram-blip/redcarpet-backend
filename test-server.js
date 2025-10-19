// Simple test script to verify backend functionality
const http = require('http');

const API_BASE = process.env.API_BASE || 'http://localhost:10000';

async function testEndpoint(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, API_BASE);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname + url.search,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ status: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

async function runTests() {
    console.log('🧪 Testing Red Carpet Productions Backend API');
    console.log('=' .repeat(50));
    
    try {
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const health = await testEndpoint('/health');
        console.log(`   Status: ${health.status}`);
        console.log(`   Response: ${JSON.stringify(health.data, null, 2)}`);
        
        if (health.status === 200) {
            console.log('   ✅ Health check passed');
        } else {
            console.log('   ❌ Health check failed');
        }
        
        console.log('');
        
        // Test telecaller assignment test endpoint
        console.log('2. Testing telecaller assignment endpoint...');
        const telecaller = await testEndpoint('/api/telecaller-assignment/test');
        console.log(`   Status: ${telecaller.status}`);
        console.log(`   Response: ${JSON.stringify(telecaller.data, null, 2)}`);
        
        if (telecaller.status === 200) {
            console.log('   ✅ Telecaller assignment endpoint working');
        } else {
            console.log('   ❌ Telecaller assignment endpoint failed');
        }
        
        console.log('');
        
        // Test contact submission (should fail without proper data, but endpoint should exist)
        console.log('3. Testing contact submission endpoint...');
        const contact = await testEndpoint('/api/contact/submit', 'POST', {
            name: 'Test User',
            email: 'test@example.com',
            subject: 'Test Subject',
            message: 'Test message'
        });
        console.log(`   Status: ${contact.status}`);
        console.log(`   Response: ${JSON.stringify(contact.data, null, 2)}`);
        
        if (contact.status < 500) {
            console.log('   ✅ Contact endpoint accessible');
        } else {
            console.log('   ❌ Contact endpoint error');
        }
        
        console.log('');
        console.log('🎉 Backend API test completed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.log('');
        console.log('💡 Make sure your backend server is running:');
        console.log('   cd backend && npm start');
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    runTests();
}

module.exports = { testEndpoint, runTests };
