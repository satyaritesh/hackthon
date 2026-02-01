const axios = require('axios');
const fs = require('fs');
require('dotenv').config({ path: './.env' });

const API_KEY = process.env.GEMINI_API_KEY;
const OUT_FILE = 'c:\\Users\\rites\\OneDrive\\Documents\\hackthon\\backend\\comprehensive_output.txt';

async function log(msg) {
    fs.appendFileSync(OUT_FILE, msg + '\n');
    console.log(msg);
}

async function start() {
    fs.writeFileSync(OUT_FILE, `STARTING TEST at ${new Date().toISOString()}\n`);
    await log(`Key Loaded: ${API_KEY ? 'Yes' : 'NO'}`);
    if (API_KEY) await log(`Key Prefix: ${API_KEY.substring(0, 8)}...`);

    // 1. LIST MODELS v1beta
    await log('\n--- Listing Models (v1beta) ---');
    try {
        const res = await axios.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        await log(`Success! Found ${res.data.models.length} models.`);
        res.data.models.forEach(m => {
            if (m.name.includes('gemini')) await log(` - ${m.name}`);
        });
    } catch (err) {
        await log(`Failed to list v1beta models: ${err.message} ${err.response?.status}`);
    }

    // 2. LIST MODELS v1
    await log('\n--- Listing Models (v1) ---');
    try {
        const res = await axios.get(`https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`);
        await log(`Success! Found ${res.data.models.length} models.`);
        res.data.models.forEach(m => {
            if (m.name.includes('gemini')) await log(` - ${m.name}`);
        });
    } catch (err) {
        await log(`Failed to list v1 models: ${err.message} ${err.response?.status}`);
    }

    // 3. TEST GENERATION
    const tests = [
        { v: 'v1beta', m: 'gemini-pro' },
        { v: 'v1beta', m: 'gemini-1.5-flash' },
        { v: 'v1', m: 'gemini-pro' },
        { v: 'v1', m: 'gemini-1.5-flash' }
    ];

    await log('\n--- Testing Generation ---');
    for (const t of tests) {
        await log(`\nTest: ${t.v} / ${t.m}`);
        try {
            const url = `https://generativelanguage.googleapis.com/${t.v}/models/${t.m}:generateContent?key=${API_KEY}`;
            await axios.post(url, { contents: [{ parts: [{ text: "hi" }] }] });
            await log(`✅ SUCCESS!`);
        } catch (err) {
            await log(`❌ FAILED: ${err.response?.status} - ${err.response?.data?.error?.message || err.message}`);
        }
    }
}

start();
