const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    googleId: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    picture: String,
    refreshToken: String,
    accessToken: String,
    tokenExpiry: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: Date,
    settings: {
        autoSubmitBuffer: {
            type: Number,
            default: 2
        }, // hours
        notifications: {
            type: Boolean,
            default: true
        },
        emailNotifications: {
            type: Boolean,
            default: false
        },
        theme: {
            type: String,
            enum: ['light', 'dark', 'system'],
            default: 'system'
        },
        preferredDocFormat: {
            type: String,
            enum: ['pdf', 'docx'],
            default: 'pdf'
        },
        soundNotifications: {
            type: Boolean,
            default: true
        }
    }
});

module.exports = mongoose.model('User', userSchema);
