const mongoose = require('mongoose');

const generatedDocumentSchema = new mongoose.Schema({
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    }, // Raw text content
    filePath: String, // Local file path
    fileUrl: String, // Public URL
    fileType: {
        type: String,
        enum: ['pdf', 'docx'],
        required: true
    },
    fileSize: Number, // in bytes
    approved: {
        type: Boolean,
        default: false
    },
    approvedAt: Date,
    generatedAt: {
        type: Date,
        default: Date.now
    },
    geminiMetadata: {
        model: String,
        tokensUsed: {
            promptTokens: Number,
            completionTokens: Number,
            totalTokens: Number
        },
        temperature: Number,
        generationTime: Number // milliseconds
    },
    regenerationCount: {
        type: Number,
        default: 0
    },
    feedbackHistory: [{ // Track refinement iterations
        feedback: String,
        timestamp: Date
    }]
});

module.exports = mongoose.model('GeneratedDocument', generatedDocumentSchema);
