const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const Notification = require('../models/Notification');
const { createNotification } = require('../services/reminderScheduler');

// @route   GET /api/notifications
// @desc    Get all notifications for user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { limit = 50, unreadOnly = false } = req.query;

        const query = { user: req.user._id };
        if (unreadOnly === 'true') {
            query.read = false;
        }

        const notifications = await Notification.find(query)
            .sort('-createdAt')
            .limit(parseInt(limit))
            .populate('assignment', 'title courseName dueDate');

        const unreadCount = await Notification.countDocuments({
            user: req.user._id,
            read: false
        });

        res.json({
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch notifications'
        });
    }
});

// @route   GET /api/notifications/unread-count
// @desc    Get count of unread notifications
// @access  Private
router.get('/unread-count', protect, async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            user: req.user._id,
            read: false
        });

        res.json({
            success: true,
            count
        });

    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get unread count'
        });
    }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', protect, async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                error: 'Notification not found'
            });
        }

        notification.read = true;
        notification.readAt = Date.now();
        await notification.save();

        res.json({
            success: true,
            notification
        });

    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to mark notification as read'
        });
    }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', protect, async (req, res) => {
    try {
        const result = await Notification.updateMany(
            { user: req.user._id, read: false },
            { read: true, readAt: Date.now() }
        );

        res.json({
            success: true,
            message: `Marked ${result.modifiedCount} notifications as read`
        });

    } catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to mark all notifications as read'
        });
    }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete a notification
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const notification = await Notification.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                error: 'Notification not found'
            });
        }

        await notification.deleteOne();

        res.json({
            success: true,
            message: 'Notification deleted'
        });

    } catch (error) {
        console.error('Delete notification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete notification'
        });
    }
});

// @route   DELETE /api/notifications
// @desc    Delete all read notifications
// @access  Private
router.delete('/', protect, async (req, res) => {
    try {
        const result = await Notification.deleteMany({
            user: req.user._id,
            read: true
        });

        res.json({
            success: true,
            message: `Deleted ${result.deletedCount} notifications`
        });

    } catch (error) {
        console.error('Delete notifications error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete notifications'
        });
    }
});

// @route   POST /api/notifications/test
// @desc    Create a test notification (development only)
// @access  Private
router.post('/test', protect, async (req, res) => {
    try {
        const notification = await createNotification(req.user._id, {
            type: 'reminder',
            title: 'Test Notification',
            message: 'This is a test notification from AssignMate',
            priority: 'medium'
        });

        res.json({
            success: true,
            notification
        });

    } catch (error) {
        console.error('Create test notification error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create test notification'
        });
    }
});

module.exports = router;
