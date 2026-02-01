require('dotenv').config({ path: './.env' });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB().then(() => {
    console.log('✅ MongoDB Connected');

    // Initialize auto-submit scheduler
    const { initializeAutoSubmitScheduler } = require('./services/autoSubmitScheduler');
    initializeAutoSubmitScheduler();
}).catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
});

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'AssignMate API Server Running' });
});

// API Routes (will be added as we create them)
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/assignments', require('./routes/assignments.routes'));
app.use('/api/ai', require('./routes/ai.routes'));
// app.use('/api/reminders', require('./routes/reminders.routes'));
app.use('/api/notifications', require('./routes/notifications.routes'));

// Error handler middleware (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📌 Environment: ${process.env.NODE_ENV}`);
});
