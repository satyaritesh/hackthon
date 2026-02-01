const fs = require('fs');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require('axios');
require('dotenv').config({ path: './.env' });

const LOG_FILE = './debug_out.txt';

function log(msg) {
    console.log(msg);
    fs.appendFileSync(LOG_FILE, msg + '\n');
}

async function run() {
    fs.writeFileSync(LOG_FILE, 'Starting debug...\n');

    // Check Key
    const key = process.env.GEMINI_API_KEY;
    log(`Key present: ${!!key}`);
    if (key) log(`Key start: ${key.substring(0, 5)}...`);

    // List Models via REST
    try {
        log('\n--- REST List Models (v1beta) ---');
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
        const res = await axios.get(url);
        log(`Status: ${res.status}`);
        if (res.data && res.data.models) {
            log(`Found ${res.data.models.length} models.`);
            res.data.models.forEach(m => {
                if (m.name.includes('gemini')) log(`Model: ${m.name}`);
            });
        }
    } catch (e) {
        log(`REST Error: ${e.message}`);
        if (e.response && e.response.data) {
            log(`Create Error Detail: ${JSON.stringify(e.response.data)}`);
        }
    }

    // Try Generation with SDK for gemini-pro
    try {
        log('\n--- SDK Generation (gemini-pro) ---');
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        await model.generateContent("Test");
        log('SUCCESS: gemini-pro works');
    } catch (e) {
        log(`FAIL: gemini-pro: ${e.message}`);
    }

    // Try Generation with SDK for gemini-1.5-flash
    try {
        log('\n--- SDK Generation (gemini-1.5-flash) ---');
        const genAI = new GoogleGenerativeAI(key);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        await model.generateContent("Test");
        log('SUCCESS: gemini-1.5-flash works');
    } catch (e) {
        log(`FAIL: gemini-1.5-flash: ${e.message}`);
    }
}

run();
