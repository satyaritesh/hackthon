const axios = require('axios');
const fs = require('fs');
require('dotenv').config({ path: './.env' });

const API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyCXayyuqRtrx_IYdqg886DOE-2ydv0bVYE';
const OUT_FILE = 'c:\\Users\\rites\\OneDrive\\Documents\\hackthon\\backend\\rest_test_output.txt';

async function testGeneric() {
    const models = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.0-pro'];
    let log = `Testing with Key: ${API_KEY.substring(0, 5)}...\n`;

    for (const model of models) {
        log += `\n----------------\nTesting model: ${model}\n`;
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
            const response = await axios.post(url, {
                contents: [{ parts: [{ text: "Hello" }] }]
            });
            log += `✅ SUCCESS! Status: ${response.status}\nResponse: ${JSON.stringify(response.data.candidates[0].content.parts[0].text)}`;
            fs.writeFileSync(OUT_FILE, log);
            return; // Stop after first success
        } catch (error) {
            log += `❌ FAILED. Status: ${error.response?.status} - ${error.response?.statusText}\n`;
            if (error.response?.data) {
                log += `Error data: ${JSON.stringify(error.response.data)}\n`;
            } else {
                log += `Error message: ${error.message}\n`;
            }
        }
    }
    fs.writeFileSync(OUT_FILE, log);
}

testGeneric();
