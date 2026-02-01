#!/usr/bin/env node

/**
 * Pre-flight check script for AssignMate
 * Verifies all requirements are met before running the application
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 AssignMate Pre-Flight Check\n');

let hasErrors = false;
let hasWarnings = false;

// Check 1: Environment files
console.log('1️⃣  Checking environment files...');
const rootEnv = path.join(__dirname, '../.env');
const frontendEnv = path.join(__dirname, '../frontend/.env');

if (!fs.existsSync(rootEnv)) {
    console.log('   ❌ Root .env file not found');
    hasErrors = true;
} else {
    console.log('   ✅ Root .env file exists');

    // Check required variables
    const envContent = fs.readFileSync(rootEnv, 'utf-8');
    const requiredVars = [
        'MONGODB_URI',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'GEMINI_API_KEY',
        'JWT_SECRET'
    ];

    requiredVars.forEach(varName => {
        if (!envContent.includes(varName)) {
            console.log(`   ⚠️  Missing ${varName} in .env`);
            hasWarnings = true;
        }
    });
}

if (!fs.existsSync(frontendEnv)) {
    console.log('   ⚠️  Frontend .env file not found');
    hasWarnings = true;
} else {
    console.log('   ✅ Frontend .env file exists');
}

// Check 2: Node modules
console.log('\n2️⃣  Checking dependencies...');
const backendModules = path.join(__dirname, '../node_modules');
const frontendModules = path.join(__dirname, '../frontend/node_modules');

if (!fs.existsSync(backendModules)) {
    console.log('   ❌ Backend node_modules not found - Run: cd backend && npm install');
    hasErrors = true;
} else {
    console.log('   ✅ Backend dependencies installed');
}

if (!fs.existsSync(frontendModules)) {
    console.log('   ❌ Frontend node_modules not found - Run: cd frontend && npm install');
    hasErrors = true;
} else {
    console.log('   ✅ Frontend dependencies installed');
}

// Check 3: Required backend packages
console.log('\n3️⃣  Checking critical packages...');
const backendPackageJson = path.join(__dirname, '../backend/package.json');
if (fs.existsSync(backendPackageJson)) {
    const pkg = JSON.parse(fs.readFileSync(backendPackageJson, 'utf-8'));
    const criticalPackages = [
        'express',
        'mongoose',
        'googleapis',
        '@google/generative-ai',
        'node-cron',
        'docx'
    ];

    criticalPackages.forEach(pkgName => {
        if (!pkg.dependencies || !pkg.dependencies[pkgName]) {
            console.log(`   ⚠️  Missing package: ${pkgName}`);
            hasWarnings = true;
        }
    });

    if (!hasWarnings) {
        console.log('   ✅ All critical packages present');
    }
}

// Check 4: File structure
console.log('\n4️⃣  Checking file structure...');
const criticalFiles = [
    'backend/server.js',
    'backend/models/User.js',
    'backend/models/Assignment.js',
    'backend/models/Notification.js',
    'backend/models/GeneratedDocument.js',
    'backend/routes/auth.routes.js',
    'backend/routes/assignments.routes.js',
    'backend/routes/ai.routes.js',
    'backend/routes/notifications.routes.js',
    'backend/services/googleClassroom.js',
    'backend/services/geminiAI.js',
    'backend/services/autoSubmitScheduler.js',
    'backend/services/reminderScheduler.js',
    'frontend/src/App.jsx',
    'frontend/src/pages/Dashboard.jsx',
    'frontend/src/pages/AssignmentDetails.jsx'
];

let missingFiles = 0;
criticalFiles.forEach(file => {
    if (!fs.existsSync(path.join(__dirname, '..', file))) {
        console.log(`   ❌ Missing: ${file}`);
        missingFiles++;
        hasErrors = true;
    }
});

if (missingFiles === 0) {
    console.log('   ✅ All critical files present');
}

// Summary
console.log('\n' + '='.repeat(50));
if (hasErrors) {
    console.log('❌ Pre-flight check FAILED - Fix errors above');
    process.exit(1);
} else if (hasWarnings) {
    console.log('⚠️  Pre-flight check passed with warnings');
    console.log('   Review warnings above before running');
    process.exit(0);
} else {
    console.log('✅ All checks passed! Ready to run AssignMate');
    console.log('\nNext steps:');
    console.log('  1. Start MongoDB: mongod');
    console.log('  2. Terminal 1: cd backend && npm run dev');
    console.log('  3. Terminal 2: cd frontend && npm run dev');
    console.log('  4. Visit: http://localhost:5173');
    process.exit(0);
}
