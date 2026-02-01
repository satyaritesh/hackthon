const cron = require('node-cron');
const Assignment = require('../models/Assignment');
const GeneratedDocument = require('../models/GeneratedDocument');
const { submitAssignment, getSubmissions, attachFileToSubmission } = require('./googleClassroom');
const { generatePDF } = require('./documentGenerator');

// Store active cron jobs
const activeCronJobs = new Map();

/**
 * Initialize auto-submit scheduler
 */
function initializeAutoSubmitScheduler() {
    // Run every 5 minutes to check for assignments ready to auto-submit
    const job = cron.schedule('*/5 * * * *', async () => {
        console.log('Running auto-submit check...');
        await checkAndSubmitAssignments();
    });

    console.log('✅ Auto-submit scheduler initialized');
    return job;
}

/**
 * Check for assignments that need auto-submission
 */
async function checkAndSubmitAssignments() {
    try {
        const now = new Date();

        // Find assignments with auto-submit enabled and due soon
        const assignments = await Assignment.find({
            autoSubmit: true,
            status: { $in: ['pending', 'generated'] },
            dueDate: { $exists: true, $gte: now },
            autoSubmitDate: { $lte: now }
        }).populate('user');

        console.log(`Found ${assignments.length} assignments ready for auto-submit`);

        for (const assignment of assignments) {
            try {
                await processAutoSubmit(assignment);
            } catch (error) {
                console.error(`Error auto-submitting assignment ${assignment._id}:`, error);
                // Continue with other assignments even if one fails
            }
        }

    } catch (error) {
        console.error('Error in auto-submit check:', error);
    }
}

/**
 * Process auto-submit for a single assignment
 */
async function processAutoSubmit(assignment) {
    try {
        console.log(`Processing auto-submit for assignment: ${assignment.title}`);

        // Get the latest generated document
        const document = await GeneratedDocument.findOne({
            assignment: assignment._id,
            user: assignment.user._id,
            status: { $in: ['pending_review', 'approved'] }
        }).sort('-createdAt');

        if (!document) {
            console.log(`No generated document found for assignment ${assignment._id}`);
            assignment.autoSubmit = false;
            await assignment.save();
            return;
        }

        // Generate PDF if not already generated
        let pdfPath = document.filePath;
        if (!pdfPath) {
            console.log('Generating PDF for submission...');
            const pdfResult = await generatePDF(document._id, assignment.user._id);
            pdfPath = pdfResult.filePath;
        }

        // Get student submissions to find submission ID
        const submissions = await getSubmissions(
            assignment.user._id,
            assignment.courseId,
            assignment.googleClassroomId
        );

        if (!submissions || submissions.length === 0) {
            throw new Error('No submission found for this assignment');
        }

        const studentSubmission = submissions[0];

        // TODO: Upload PDF to Google Drive and attach to submission
        // For now, we'll just mark it as submitted in classroom

        // Submit the assignment
        await submitAssignment(
            assignment.user._id,
            assignment.courseId,
            assignment.googleClassroomId,
            studentSubmission.id
        );

        // Update assignment status
        assignment.status = 'completed';
        assignment.submittedAt = Date.now();
        assignment.autoSubmitted = true;
        await assignment.save();

        console.log(`✅ Successfully auto-submitted assignment: ${assignment.title}`);

    } catch (error) {
        console.error(`Failed to auto-submit assignment ${assignment._id}:`, error);

        // Disable auto-submit on failure to prevent repeated attempts
        assignment.autoSubmit = false;
        assignment.autoSubmitError = error.message;
        await assignment.save();

        throw error;
    }
}

/**
 * Enable auto-submit for an assignment
 */
async function enableAutoSubmit(assignmentId, userId, bufferHours = 2) {
    try {
        const assignment = await Assignment.findOne({
            _id: assignmentId,
            user: userId
        });

        if (!assignment) {
            throw new Error('Assignment not found');
        }

        if (!assignment.dueDate) {
            throw new Error('Assignment must have a due date for auto-submit');
        }

        // Check if there's a generated document
        const document = await GeneratedDocument.findOne({
            assignment: assignmentId,
            user: userId
        });

        if (!document) {
            throw new Error('Generate assignment content before enabling auto-submit');
        }

        // Calculate auto-submit time (buffer hours before due date)
        const autoSubmitDate = new Date(assignment.dueDate);
        autoSubmitDate.setHours(autoSubmitDate.getHours() - bufferHours);

        // Check if auto-submit time is in the past
        if (autoSubmitDate <= new Date()) {
            throw new Error('Auto-submit time would be in the past. Assignment due date is too soon.');
        }

        assignment.autoSubmit = true;
        assignment.autoSubmitDate = autoSubmitDate;
        assignment.autoSubmitBuffer = bufferHours;
        await assignment.save();

        return {
            success: true,
            assignment,
            autoSubmitDate
        };

    } catch (error) {
        console.error('Enable auto-submit error:', error);
        throw error;
    }
}

/**
 * Disable auto-submit for an assignment
 */
async function disableAutoSubmit(assignmentId, userId) {
    try {
        const assignment = await Assignment.findOne({
            _id: assignmentId,
            user: userId
        });

        if (!assignment) {
            throw new Error('Assignment not found');
        }

        assignment.autoSubmit = false;
        assignment.autoSubmitDate = null;
        await assignment.save();

        return {
            success: true,
            assignment
        };

    } catch (error) {
        console.error('Disable auto-submit error:', error);
        throw error;
    }
}

/**
 * Get auto-submit status for an assignment
 */
async function getAutoSubmitStatus(assignmentId, userId) {
    try {
        const assignment = await Assignment.findOne({
            _id: assignmentId,
            user: userId
        });

        if (!assignment) {
            throw new Error('Assignment not found');
        }

        return {
            enabled: assignment.autoSubmit || false,
            scheduledTime: assignment.autoSubmitDate,
            bufferHours: assignment.autoSubmitBuffer,
            dueDate: assignment.dueDate,
            status: assignment.status,
            autoSubmitted: assignment.autoSubmitted || false,
            error: assignment.autoSubmitError
        };

    } catch (error) {
        console.error('Get auto-submit status error:', error);
        throw error;
    }
}

module.exports = {
    initializeAutoSubmitScheduler,
    checkAndSubmitAssignments,
    enableAutoSubmit,
    disableAutoSubmit,
    getAutoSubmitStatus
};
