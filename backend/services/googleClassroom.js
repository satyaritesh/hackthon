const { google } = require('googleapis');
const User = require('../models/User');
const Assignment = require('../models/Assignment');

/**
 * Get Google Classroom client for a user
 */
async function getClassroomClient(userId) {
    const user = await User.findById(userId);

    if (!user || !user.refreshToken) {
        throw new Error('User not found or not authenticated with Google');
    }

    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
        refresh_token: user.refreshToken,
        access_token: user.accessToken,
        expiry_date: user.tokenExpiry
    });

    // Refresh token if expired
    if (new Date() >= new Date(user.tokenExpiry)) {
        const { credentials } = await oauth2Client.refreshAccessToken();
        user.accessToken = credentials.access_token;
        user.tokenExpiry = new Date(credentials.expiry_date);
        await user.save();

        oauth2Client.setCredentials(credentials);
    }

    return google.classroom({ version: 'v1', auth: oauth2Client });
}

/**
 * Fetch all courses for a user
 */
async function getUserCourses(userId) {
    try {
        const classroom = await getClassroomClient(userId);

        const response = await classroom.courses.list({
            studentId: 'me',
            courseStates: ['ACTIVE']
        });

        return response.data.courses || [];
    } catch (error) {
        console.error('Error fetching courses:', error);
        throw new Error('Failed to fetch courses from Google Classroom');
    }
}

/**
 * Fetch all course work (assignments) for specific courses
 */
async function getCourseWork(userId, courseIds = []) {
    try {
        const classroom = await getClassroomClient(userId);
        let allCourseWork = [];

        // If no courseIds provided, get all active courses
        if (courseIds.length === 0) {
            const courses = await getUserCourses(userId);
            courseIds = courses.map(course => course.id);
        }

        // Fetch course work for each course
        for (const courseId of courseIds) {
            try {
                const response = await classroom.courses.courseWork.list({
                    courseId: courseId,
                    orderBy: 'dueDate desc'
                });

                if (response.data.courseWork) {
                    // Get course details
                    const course = await classroom.courses.get({ id: courseId });

                    const courseWorkWithDetails = response.data.courseWork.map(work => ({
                        ...work,
                        courseName: course.data.name,
                        courseSection: course.data.section,
                        courseRoom: course.data.room
                    }));

                    allCourseWork = allCourseWork.concat(courseWorkWithDetails);
                }
            } catch (err) {
                console.error(`Error fetching course work for course ${courseId}:`, err.message);
                // Continue with other courses even if one fails
            }
        }

        return allCourseWork;
    } catch (error) {
        console.error('Error fetching course work:', error);
        throw new Error('Failed to fetch assignments from Google Classroom');
    }
}

async function syncAssignments(userId) {
    try {
        console.log('🔄 Starting sync for user:', userId);
        const courseWork = await getCourseWork(userId);
        const user = await User.findById(userId);

        console.log(`📦 Found ${courseWork.length} assignments to sync`);

        let syncedCount = 0;
        let updatedCount = 0;

        for (const work of courseWork) {
            try {
                // Check if assignment already exists
                let assignment = await Assignment.findOne({
                    user: userId,  // Fixed: was 'userId', should be 'user'
                    googleClassroomId: work.id
                });

                const assignmentData = {
                    user: userId,  // Fixed: was 'userId', should be 'user'
                    googleClassroomId: work.id,
                    courseId: work.courseId,
                    courseName: work.courseName,
                    courseSection: work.courseSection,
                    title: work.title,
                    description: work.description || '',
                    dueDate: work.dueDate ? constructDueDate(work.dueDate, work.dueTime) : null,
                    maxPoints: work.maxPoints || 100,
                    materials: work.materials || [],  // Keep as-is, Mixed type accepts objects
                    workType: work.workType || 'ASSIGNMENT',
                    state: work.state || 'PUBLISHED'
                };

                if (assignment) {
                    // Update existing assignment
                    Object.assign(assignment, assignmentData);
                    assignment.lastSynced = Date.now();
                    await assignment.save();
                    updatedCount++;
                    console.log(`✅ Updated: ${work.title}`);
                } else {
                    // Create new assignment
                    assignment = await Assignment.create({
                        ...assignmentData,
                        status: 'pending',
                        lastSynced: Date.now()
                    });
                    syncedCount++;
                    console.log(`✨ Created: ${work.title}`);
                }
            } catch (err) {
                console.error(`❌ Error syncing assignment "${work.title}":`, err.message);
                // Continue with other assignments
            }
        }

        console.log(`\n✅ Sync complete! New: ${syncedCount}, Updated: ${updatedCount}`);

        return {
            success: true,
            syncedCount,
            updatedCount,
            totalAssignments: courseWork.length
        };
    } catch (error) {
        console.error('Error syncing assignments:', error);
        throw error;
    }
}

/**
 * Get student submissions for an assignment
 */
async function getSubmissions(userId, courseId, courseWorkId) {
    try {
        const classroom = await getClassroomClient(userId);

        const response = await classroom.courses.courseWork.studentSubmissions.list({
            courseId: courseId,
            courseWorkId: courseWorkId,
            userId: 'me'
        });

        return response.data.studentSubmissions || [];
    } catch (error) {
        console.error('Error fetching submissions:', error);
        throw new Error('Failed to fetch submissions');
    }
}

/**
 * Submit an assignment to Google Classroom
 */
async function submitAssignment(userId, courseId, courseWorkId, submissionId) {
    try {
        const classroom = await getClassroomClient(userId);

        const response = await classroom.courses.courseWork.studentSubmissions.turnIn({
            courseId: courseId,
            courseWorkId: courseWorkId,
            id: submissionId
        });

        return response.data;
    } catch (error) {
        console.error('Error submitting assignment:', error);
        throw new Error('Failed to submit assignment to Google Classroom');
    }
}

/**
 * Attach a file to a student submission
 */
async function attachFileToSubmission(userId, courseId, courseWorkId, submissionId, driveFileId, title) {
    try {
        const classroom = await getClassroomClient(userId);

        const response = await classroom.courses.courseWork.studentSubmissions.modifyAttachments({
            courseId: courseId,
            courseWorkId: courseWorkId,
            id: submissionId,
            requestBody: {
                addAttachments: [
                    {
                        driveFile: {
                            id: driveFileId,
                            title: title
                        }
                    }
                ]
            }
        });

        return response.data;
    } catch (error) {
        console.error('Error attaching file:', error);
        throw new Error('Failed to attach file to submission');
    }
}

/**
 * Helper function to construct due date from Google Classroom format
 */
function constructDueDate(dueDate, dueTime) {
    if (!dueDate) return null;

    const { year, month, day } = dueDate;
    const { hours = 23, minutes = 59 } = dueTime || {};

    return new Date(year, month - 1, day, hours, minutes);
}

module.exports = {
    getClassroomClient,
    getUserCourses,
    getCourseWork,
    syncAssignments,
    getSubmissions,
    submitAssignment,
    attachFileToSubmission
};
