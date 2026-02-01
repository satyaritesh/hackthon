const axios = require('axios');
require('dotenv').config({ path: './.env' });

async function listModels() {
    const key = process.env.GEMINI_API_KEY;
    console.log('Using Key:', key ? 'Found (Starts with ' + key.substring(0, 5) + '...)' : 'MISSING');

    if (!key) return;

    try {
        console.log('Fetching available models...');
        // Try v1beta
        const response = await axios.get(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
        );

        console.log('\n✅ Available Models (v1beta):');
        const models = response.data.models;
        models.forEach(m => {
            if (m.name.includes('gemini')) {
                console.log(`- ${m.name} (Supported methods: ${m.supportedGenerationMethods.join(', ')})`);
            }
        });

    } catch (error) {
        console.error('❌ Error fetching models:', error.response ? error.response.data : error.message);

        // Try v1 as fallback
        try {
            console.log('\nTrying v1 API...');
            const responseV1 = await axios.get(
                `https://generativelanguage.googleapis.com/v1/models?key=${key}`
            );
            console.log('\n✅ Available Models (v1):');
            responseV1.data.models.forEach(m => {
                if (m.name.includes('gemini')) {
                    console.log(`- ${m.name}`);
                }
            });
        } catch (errV1) {
            console.error('❌ Error fetching v1 models:', errV1.response ? errV1.response.data : errV1.message);
        }
    }
}

listModels();
