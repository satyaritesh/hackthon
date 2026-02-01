const cron = require('node-cron');
const Notification = require('../models/Notification');
const Assignment = require('../models/Assignment');

// Store active reminder jobs
const activeReminderJobs = new Map();

/**
 * Initialize reminder scheduler
 */
function initializeReminderScheduler() {
    // Run every hour to check for assignments due soon
    const job = cron.schedule('0 * * * *', async () => {
        console.log('Running reminder check...');
        await checkAndSendReminders();
    });

    console.log('✅ Reminder scheduler initialized');
    return job;
}

/**
 * Check for assignments that need reminders
 */
async function checkAndSendReminders() {
    try {
        const now = new Date();
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

        // Find assignments due soon (24-48 hours)
        const assignmentsDueSoon = await Assignment.find({
            status: { $in: ['pending', 'generated'] },
            dueDate: {
                $gte: in24Hours,
                $lte: in48Hours
            }
        }).populate('userId');

        console.log(`Found ${assignmentsDueSoon.length} assignments due soon`);

        for (const assignment of assignmentsDueSoon) {
            await createReminder(assignment, 'due_soon');
        }

        // Find overdue assignments
        const overdueAssignments = await Assignment.find({
            status: { $in: ['pending', 'generated'] },
            dueDate: { $lt: now }
        }).populate('userId');

        for (const assignment of overdueAssignments) {
            await createReminder(assignment, 'overdue');
        }

    } catch (error) {
        console.error('Error in reminder check:', error);
    }
}

/**
 * Create a notification/reminder
 */
async function createReminder(assignment, type) {
    try {
        // Check if notification already exists (within last 12 hours)
        const recentNotification = await Notification.findOne({
            user: assignment.userId,
            assignment: assignment._id,
            type: type,
            createdAt: { $gte: new Date(Date.now() - 12 * 60 * 60 * 1000) }
        });

        if (recentNotification) {
            return; // Don't create duplicate notifications
        }

        let title, message, priority;

        if (type === 'due_soon') {
            title = '📅 Assignment Due Soon';
            message = `"${assignment.title}" is due in ${getTimeUntilDue(assignment.dueDate)}`;
            priority = 'medium';
        } else if (type === 'overdue') {
            title = '⚠️ Assignment Overdue';
            message = `"${assignment.title}" is overdue!`;
            priority = 'high';
        }

        await Notification.create({
            user: assignment.userId,
            assignment: assignment._id,
            type: type,
            title: title,
            message: message,
            priority: priority,
            actionUrl: `/assignments/${assignment._id}`,
            metadata: {
                assignmentTitle: assignment.title,
                dueDate: assignment.dueDate,
                courseName: assignment.courseName
            }
        });

        console.log(`✅ Created ${type} reminder for assignment: ${assignment.title}`);

    } catch (error) {
        console.error('Error creating reminder:', error);
    }
}

/**
 * Get time until due date in human-readable format
 */
function getTimeUntilDue(dueDate) {
    const now = new Date();
    const diff = new Date(dueDate) - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 24) {
        return `${hours} hour${hours !== 1 ? 's' : ''}`;
    } else {
        const days = Math.floor(hours / 24);
        return `${days} day${days !== 1 ? 's' : ''}`;
    }
}

/**
 * Create custom notification
 */
async function createNotification(userId, data) {
    try {
        const notification = await Notification.create({
            user: userId,
            assignment: data.assignmentId,
            type: data.type || 'info',
            title: data.title,
            message: data.message,
            priority: data.priority || 'medium',
            actionUrl: data.actionUrl,
            metadata: data.metadata
        });

        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}

module.exports = {
    initializeReminderScheduler,
    checkAndSendReminders,
    createNotification
};
