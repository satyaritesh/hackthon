const { GoogleGenerativeAI } = require("@google/generative-ai");
const GeneratedDocument = require("../models/GeneratedDocument");
const Assignment = require("../models/Assignment");

// =======================
// ENV VALIDATION
// =======================
if (!process.env.GEMINI_API_KEY) {
    console.error("❌ GEMINI_API_KEY is missing");
    throw new Error("GEMINI_API_KEY is required");
}

// =======================
// INIT GEMINI
// =======================
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = "gemini-1.5-flash";

// =======================
// MAIN GENERATION
// =======================
async function generateAssignmentContent(userId, assignmentId, customPrompt = "") {
    try {
        console.log("🤖 Generating content for assignment:", assignmentId);
        // Log key prefix for debugging
        const key = process.env.GEMINI_API_KEY;
        console.log(`🔑 Using Key: ${key ? key.substring(0, 8) + '...' : 'MISSING'}`);

        const assignment = await Assignment.findOne({
            _id: assignmentId,
            user: userId,
        });

        if (!assignment) {
            throw new Error("Assignment not found");
        }

        const prompt = buildPrompt(assignment, customPrompt);

        // Explicitly use v1beta for gemini-1.5-flash
        const model = genAI.getGenerativeModel({
            model: MODEL_NAME
        }, { apiVersion: 'v1beta' });

        const startTime = Date.now();

        const result = await model.generateContent(prompt);
        const generatedText = result.response.text();

        const generationTime = Date.now() - startTime;

        const document = await GeneratedDocument.create({
            assignment: assignmentId,
            user: userId,
            content: generatedText,
            prompt: prompt,
            modelUsed: MODEL_NAME,
            generationTime,
            status: "pending_review",
        });

        assignment.status = "generated";
        assignment.aiGenerated = true;
        await assignment.save();

        return {
            success: true,
            document,
            generationTime,
        };
    } catch (error) {
        console.error("❌ Gemini generation failed:", error);
        throw new Error(`Failed to generate content: ${error.message}`);
    }
}

// =======================
// REGENERATION WITH FEEDBACK
// =======================
async function regenerateContent(userId, documentId, feedback) {
    try {
        const document = await GeneratedDocument.findOne({
            _id: documentId,
            user: userId,
        }).populate("assignment");

        if (!document) {
            throw new Error("Document not found");
        }

        const refinementPrompt = `
You are revising an academic assignment.

Previous content:
${document.content}

User feedback:
${feedback}

Assignment:
Title: ${document.assignment.title}
Description: ${document.assignment.description}

Revise the content carefully and improve quality.
`;

        const model = genAI.getGenerativeModel({
            model: MODEL_NAME,
        }, { apiVersion: 'v1beta' });

        const startTime = Date.now();
        const result = await model.generateContent(refinementPrompt);
        const updatedText = result.response.text();

        document.content = updatedText;
        document.lastModified = Date.now();
        document.generationTime = Date.now() - startTime;
        document.regenerationCount += 1;

        await document.save();

        return {
            success: true,
            document,
        };
    } catch (error) {
        console.error("❌ Regeneration failed:", error);
        throw new Error("Failed to regenerate content");
    }
}

// =======================
// STREAMING GENERATION
// =======================
async function streamGenerateContent(userId, assignmentId, customPrompt = "", onChunk) {
    try {
        const assignment = await Assignment.findOne({
            _id: assignmentId,
            user: userId,
        });

        if (!assignment) {
            throw new Error("Assignment not found");
        }

        const prompt = buildPrompt(assignment, customPrompt);

        const model = genAI.getGenerativeModel({
            model: MODEL_NAME,
        }, { apiVersion: 'v1beta' });

        const streamResult = await model.generateContentStream(prompt);

        let fullText = "";

        for await (const chunk of streamResult.stream) {
            const text = chunk.text();
            fullText += text;
            if (onChunk) onChunk(text, fullText);
        }

        const document = await GeneratedDocument.create({
            assignment: assignmentId,
            user: userId,
            content: fullText,
            prompt: prompt,
            modelUsed: MODEL_NAME,
            status: "pending_review",
        });

        assignment.status = "generated";
        assignment.aiGenerated = true;
        await assignment.save();

        return document;
    } catch (error) {
        console.error("❌ Streaming failed:", error);
        throw error;
    }
}

// =======================
// PROMPT BUILDER
// =======================
function buildPrompt(assignment, customPrompt) {
    return `
You are an academic assistant.

Assignment Details:
Title: ${assignment.title}
Course: ${assignment.courseName || "General"}
Description: ${assignment.description || "No description"}

Instructions:
- Academic tone
- Clear structure
- Accurate explanations
- No plagiarism

${customPrompt ? `Additional Instructions:\n${customPrompt}` : ""}

Generate the assignment content now.
`;
}

// =======================
// EXPORTS
// =======================
module.exports = {
    generateAssignmentContent,
    regenerateContent,
    streamGenerateContent,
};
