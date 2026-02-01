const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const { protect } = require('../middleware/auth.middleware');
const { syncAssignments, getUserCourses } = require('../services/googleClassroom');

// @route   POST /api/assignments/sync
// @desc    Sync assignments from Google Classroom
// @access  Private
router.post('/sync', protect, async (req, res) => {
    try {
        const result = await syncAssignments(req.user._id);

        res.json({
            success: true,
            message: 'Assignments synced successfully',
            ...result
        });
    } catch (error) {
        console.error('Sync error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to sync assignments'
        });
    }
});

// @route   GET /api/assignments/courses
// @desc    Get all user courses from Google Classroom
// @access  Private
router.get('/courses', protect, async (req, res) => {
    try {
        const courses = await getUserCourses(req.user._id);

        res.json({
            success: true,
            count: courses.length,
            courses
        });
    } catch (error) {
        console.error('Courses error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch courses'
        });
    }
});

// @route   GET /api/assignments
// @desc    Get all assignments for user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { status, courseId, sortBy = 'dueDate' } = req.query;

        const filter = { user: req.user._id };

        if (status) {
            filter.status = status;
        }

        if (courseId) {
            filter.courseId = courseId;
        }

        const assignments = await Assignment.find(filter)
            .sort(sortBy)
            .lean();

        res.json({
            success: true,
            count: assignments.length,
            assignments
        });
    } catch (error) {
        console.error('Get assignments error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch assignments'
        });
    }
});

// @route   GET /api/assignments/pending
// @desc    Get pending assignments
// @access  Private
router.get('/pending', protect, async (req, res) => {
    try {
        const assignments = await Assignment.find({
            user: req.user._id,
            status: { $in: ['pending', 'in-progress', 'generated'] }
        })
            .sort('dueDate')
            .lean();

        res.json({
            success: true,
            count: assignments.length,
            assignments
        });
    } catch (error) {
        console.error('Get pending assignments error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch pending assignments'
        });
    }
});

// @route   GET /api/assignments/completed
// @desc    Get completed assignments
// @access  Private
router.get('/completed', protect, async (req, res) => {
    try {
        const assignments = await Assignment.find({
            user: req.user._id,
            status: 'completed'
        })
            .sort('-completedAt')
            .lean();

        res.json({
            success: true,
            count: assignments.length,
            assignments
        });
    } catch (error) {
        console.error('Get completed assignments error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch completed assignments'
        });
    }
});

// @route   GET /api/assignments/:id
// @desc    Get single assignment by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!assignment) {
            return res.status(404).json({
                success: false,
                error: 'Assignment not found'
            });
        }

        res.json({
            success: true,
            assignment
        });
    } catch (error) {
        console.error('Get assignment error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch assignment'
        });
    }
});

// @route   PUT /api/assignments/:id
// @desc    Update assignment
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!assignment) {
            return res.status(404).json({
                success: false,
                error: 'Assignment not found'
            });
        }

        const allowedUpdates = ['status', 'aiGenerated', 'autoSubmit', 'autoSubmitDate', 'notes'];
        const updates = {};

        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        Object.assign(assignment, updates);
        await assignment.save();

        res.json({
            success: true,
            assignment
        });
    } catch (error) {
        console.error('Update assignment error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update assignment'
        });
    }
});

// @route   DELETE /api/assignments/:id
// @desc    Delete assignment
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const assignment = await Assignment.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!assignment) {
            return res.status(404).json({
                success: false,
                error: 'Assignment not found'
            });
        }

        await assignment.deleteOne();

        res.json({
            success: true,
            message: 'Assignment deleted successfully'
        });
    } catch (error) {
        console.error('Delete assignment error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete assignment'
        });
    }
});

// @route   GET /api/assignments/stats/overview
// @desc    Get assignment statistics
// @access  Private
router.get('/stats/overview', protect, async (req, res) => {
    try {
        const totalAssignments = await Assignment.countDocuments({ user: req.user._id });
        const pendingAssignments = await Assignment.countDocuments({
            user: req.user._id,
            status: { $in: ['pending', 'in-progress', 'generated'] }
        });
        const completedAssignments = await Assignment.countDocuments({
            user: req.user._id,
            status: 'completed'
        });

        // Due soon (within 48 hours)
        const twoDaysFromNow = new Date();
        twoDaysFromNow.setHours(twoDaysFromNow.getHours() + 48);

        const dueSoonAssignments = await Assignment.countDocuments({
            user: req.user._id,
            status: { $in: ['pending', 'in-progress', 'generated'] },
            dueDate: { $lte: twoDaysFromNow, $gte: new Date() }
        });

        res.json({
            success: true,
            stats: {
                total: totalAssignments,
                pending: pendingAssignments,
                completed: completedAssignments,
                dueSoon: dueSoonAssignments
            }
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch statistics'
        });
    }
});

// @route   POST /api/assignments/:id/auto-submit/enable
// @desc    Enable auto-submit for an assignment
// @access  Private
router.post('/:id/auto-submit/enable', protect, async (req, res) => {
    try {
        const { bufferHours = 2 } = req.body;
        const { enableAutoSubmit } = require('../services/autoSubmitScheduler');

        const result = await enableAutoSubmit(req.params.id, req.user._id, bufferHours);

        res.json({
            success: true,
            message: 'Auto-submit enabled successfully',
            ...result
        });

    } catch (error) {
        console.error('Enable auto-submit error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to enable auto-submit'
        });
    }
});

// @route   POST /api/assignments/:id/auto-submit/disable
// @desc    Disable auto-submit for an assignment
// @access  Private
router.post('/:id/auto-submit/disable', protect, async (req, res) => {
    try {
        const { disableAutoSubmit } = require('../services/autoSubmitScheduler');

        const result = await disableAutoSubmit(req.params.id, req.user._id);

        res.json({
            success: true,
            message: 'Auto-submit disabled successfully',
            ...result
        });

    } catch (error) {
        console.error('Disable auto-submit error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to disable auto-submit'
        });
    }
});

// @route   GET /api/assignments/:id/auto-submit/status
// @desc    Get auto-submit status for an assignment
// @access  Private
router.get('/:id/auto-submit/status', protect, async (req, res) => {
    try {
        const { getAutoSubmitStatus } = require('../services/autoSubmitScheduler');

        const status = await getAutoSubmitStatus(req.params.id, req.user._id);

        res.json({
            success: true,
            status
        });

    } catch (error) {
        console.error('Get auto-submit status error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to get auto-submit status'
        });
    }
});

module.exports = router;
