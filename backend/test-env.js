// Test environment variables loading
require('dotenv').config({ path: '../.env' });

console.log('=== Environment Variables Check ===');
console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✅ Found' : '❌ NOT FOUND');
console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Found' : '❌ NOT FOUND');
console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ Found' : '❌ NOT FOUND');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Found' : '❌ NOT FOUND');
console.log('PORT:', process.env.PORT || '5000 (default)');
console.log('===================================');
