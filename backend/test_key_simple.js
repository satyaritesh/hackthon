const axios = require('axios');
const fs = require('fs');
require('dotenv').config({ path: './.env' });

const API_KEY = process.env.GEMINI_API_KEY;
const OUT = 'c:\\Users\\rites\\OneDrive\\Documents\\hackthon\\backend\\key_test.txt';

async function test() {
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
        const res = await axios.get(url);
        fs.writeFileSync(OUT, `SUCCESS: Found ${res.data.models.length} models`);
    } catch (err) {
        fs.writeFileSync(OUT, `ERROR: ${err.message} - ${JSON.stringify(err.response?.data || {})}`);
    }
}
test();
