#!/usr/bin/env node

// Script to check which files should be committed to Git
console.log('🔍 Checking files that should be in Git repository...\n');

const fs = require('fs');
const path = require('path');

// Files that MUST be in the repository
const criticalFiles = [
    'server.js',
    'package.json',
    '.gitignore',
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
    'models/Client.js',
    'models/Contact.js',
    'models/Registration.js',
    'models/Activity.js',
    'models/AuditLog.js',
    'models/ImpersonationSession.js',
    'models/ManagerStatus.js',
    'models/TelecallerClient.js',
    'middleware/auth.js',
    'middleware/csrf.js',
    'middleware/rateLimiter.js'
];

console.log('📁 CRITICAL FILES CHECK:');
console.log('=' .repeat(50));

let allPresent = true;
let missingFiles = [];

criticalFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - MISSING!`);
        allPresent = false;
        missingFiles.push(file);
    }
});

console.log('\n📂 FOLDER STRUCTURE CHECK:');
console.log('=' .repeat(50));

const requiredFolders = ['routes', 'models', 'middleware'];
requiredFolders.forEach(folder => {
    if (fs.existsSync(folder)) {
        const files = fs.readdirSync(folder);
        console.log(`✅ ${folder}/ (${files.length} files)`);
        files.forEach(file => {
            console.log(`   📄 ${file}`);
        });
    } else {
        console.log(`❌ ${folder}/ - MISSING!`);
        allPresent = false;
    }
});

console.log('\n🔍 FILES TO COMMIT:');
console.log('=' .repeat(50));

function getAllFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            // Skip node_modules and .git
            if (!['node_modules', '.git', 'tmp', 'temp'].includes(file)) {
                getAllFiles(filePath, fileList);
            }
        } else {
            // Skip log files and other temporary files
            if (!file.match(/\.(log|tmp|temp)$/) && file !== '.env') {
                fileList.push(filePath.replace(/\\/g, '/'));
            }
        }
    });
    
    return fileList;
}

const allFiles = getAllFiles('.');
console.log('All files that should be committed:');
allFiles.forEach(file => {
    console.log(`📄 ${file}`);
});

console.log('\n' + '=' .repeat(60));

if (allPresent) {
    console.log('🎉 ALL CRITICAL FILES PRESENT!');
    console.log('✅ Ready to commit to Git');
    console.log('\n📋 Next steps:');
    console.log('1. git add .');
    console.log('2. git commit -m "Add all backend files for deployment"');
    console.log('3. git push origin main');
} else {
    console.log('❌ MISSING CRITICAL FILES!');
    console.log('\n🚨 Missing files:');
    missingFiles.forEach(file => {
        console.log(`   ❌ ${file}`);
    });
    console.log('\n⚠️  Cannot deploy until all files are present!');
}

console.log('\n📊 Summary:');
console.log(`Total files to commit: ${allFiles.length}`);
console.log(`Critical files present: ${criticalFiles.length - missingFiles.length}/${criticalFiles.length}`);
console.log(`Missing files: ${missingFiles.length}`);

console.log('=' .repeat(60));
