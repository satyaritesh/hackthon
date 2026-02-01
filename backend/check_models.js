const axios = require('axios');

require('dotenv').config({ path: './.env' });

const API_KEY = process.env.GEMINI_API_KEY;

async function check() {
    console.log('Starting model check...');
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
        console.log('Fetching:', url);

        const response = await axios.get(url);
        console.log('Status:', response.status);

        if (response.data && response.data.models) {
            console.log('✅ Models found:');
            response.data.models.forEach(m => {
                if (m.name.includes('gemini')) {
                    console.log(`- ${m.name}`);
                }
            });
        } else {
            console.log('❌ No models in response data');
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('Data:', error.response.data);
        }
    }
}

check();
