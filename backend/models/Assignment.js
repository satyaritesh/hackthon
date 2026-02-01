const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    googleClassroomId: {
        type: String,
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    courseId: {
        type: String,
        required: true
    },
    courseName: String,
    courseColor: String,
    title: {
        type: String,
        required: true
    },
    description: String,
    materials: [{
        type: mongoose.Schema.Types.Mixed  // Accept any type (objects, strings, etc.)
    }],
    attachments: [{
        type: String,
        url: String,
        mimeType: String
    }],
    dueDate: Date,
    maxPoints: {
        type: Number,
        default: 100
    },
    workType: {
        type: String,
        enum: ['ASSIGNMENT', 'SHORT_ANSWER_QUESTION', 'MULTIPLE_CHOICE_QUESTION', 'MATERIAL'],
        default: 'ASSIGNMENT'
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'generated', 'completed', 'late'],
        default: 'pending'
    },
    aiGenerated: {
        type: Boolean,
        default: false
    },
    generatedDocId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'GeneratedDocument'
    },
    autoSubmit: {
        type: Boolean,
        default: false
    },
    autoSubmitDate: Date,
    autoSubmitBuffer: {
        type: Number,
        default: 2
    },
    autoSubmitted: {
        type: Boolean,
        default: false
    },
    autoSubmitError: String,
    submitted: {
        type: Boolean,
        default: false
    },
    submittedAt: Date,
    grade: {
        score: Number,
        maxPoints: Number,
        letterGrade: String,
        feedback: String,
        gradedAt: Date
    },
    synced: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update updatedAt on save
assignmentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Assignment', assignmentSchema);
