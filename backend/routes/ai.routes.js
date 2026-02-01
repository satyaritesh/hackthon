const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { generateAssignmentContent, regenerateContent } = require('../services/geminiAI');
const GeneratedDocument = require('../models/GeneratedDocument');

// @route   POST /api/ai/generate/:assignmentId
// @desc    Generate content for an assignment using Gemini AI
// @access  Private
router.post('/generate/:assignmentId', protect, async (req, res) => {
    try {
        const { customPrompt } = req.body;
        console.log(11111);


        const result = await generateAssignmentContent(
            req.user._id,
            req.params.assignmentId,
            customPrompt
        );

        res.json({
            success: true,
            message: 'Content generated successfully',
            ...result
        });

    } catch (error) {
        console.error('Generate error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate content'
        });
    }
});

// @route   POST /api/ai/regenerate/:documentId
// @desc    Regenerate content with feedback
// @access  Private
router.post('/regenerate/:documentId', protect, async (req, res) => {
    try {
        const { feedback } = req.body;

        if (!feedback) {
            return res.status(400).json({
                success: false,
                error: 'Feedback is required for regeneration'
            });
        }

        const result = await regenerateContent(
            req.user._id,
            req.params.documentId,
            feedback
        );

        res.json({
            success: true,
            message: 'Content regenerated successfully',
            ...result
        });

    } catch (error) {
        console.error('Regenerate error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to regenerate content'
        });
    }
});

// @route   GET /api/ai/documents/:assignmentId
// @desc    Get all generated documents for an assignment
// @access  Private
router.get('/documents/:assignmentId', protect, async (req, res) => {
    try {
        const documents = await GeneratedDocument.find({
            assignment: req.params.assignmentId,
            user: req.user._id
        }).sort('-createdAt');

        res.json({
            success: true,
            count: documents.length,
            documents
        });

    } catch (error) {
        console.error('Get documents error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch documents'
        });
    }
});

// @route   GET /api/ai/document/:documentId
// @desc    Get a specific generated document
// @access  Private
router.get('/document/:documentId', protect, async (req, res) => {
    try {
        const document = await GeneratedDocument.findOne({
            _id: req.params.documentId,
            user: req.user._id
        }).populate('assignment');

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found'
            });
        }

        res.json({
            success: true,
            document
        });

    } catch (error) {
        console.error('Get document error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch document'
        });
    }
});

// @route   PUT /api/ai/document/:documentId
// @desc    Update document status or content
// @access  Private
router.put('/document/:documentId', protect, async (req, res) => {
    try {
        const document = await GeneratedDocument.findOne({
            _id: req.params.documentId,
            user: req.user._id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found'
            });
        }

        const allowedUpdates = ['status', 'content'];
        const updates = {};

        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                updates[key] = req.body[key];
            }
        });

        Object.assign(document, updates);
        document.lastModified = Date.now();
        await document.save();

        res.json({
            success: true,
            document
        });

    } catch (error) {
        console.error('Update document error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update document'
        });
    }
});

// @route   DELETE /api/ai/document/:documentId
// @desc    Delete a generated document
// @access  Private
router.delete('/document/:documentId', protect, async (req, res) => {
    try {
        const document = await GeneratedDocument.findOne({
            _id: req.params.documentId,
            user: req.user._id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found'
            });
        }

        await document.deleteOne();

        res.json({
            success: true,
            message: 'Document deleted successfully'
        });

    } catch (error) {
        console.error('Delete document error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete document'
        });
    }
});

// @route   POST /api/ai/generate-pdf/:documentId
// @desc    Generate PDF from document
// @access  Private
router.post('/generate-pdf/:documentId', protect, async (req, res) => {
    try {
        const { generatePDF } = require('../services/documentGenerator');

        const result = await generatePDF(req.params.documentId, req.user._id);

        res.json({
            success: true,
            message: 'PDF generated successfully',
            ...result
        });

    } catch (error) {
        console.error('Generate PDF error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate PDF'
        });
    }
});

// @route   POST /api/ai/generate-docx/:documentId
// @desc    Generate DOCX from document
// @access  Private
router.post('/generate-docx/:documentId', protect, async (req, res) => {
    try {
        const { generateDOCX } = require('../services/documentGenerator');

        const result = await generateDOCX(req.params.documentId, req.user._id);

        res.json({
            success: true,
            message: 'DOCX generated successfully',
            ...result
        });

    } catch (error) {
        console.error('Generate DOCX error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate DOCX'
        });
    }
});

// @route   GET /api/ai/download/:documentId/:format
// @desc    Download generated document (pdf or docx)
// @access  Private
router.get('/download/:documentId/:format', protect, async (req, res) => {
    try {
        const { documentId, format } = req.params;
        const path = require('path');
        const fs = require('fs');

        // Verify document belongs to user
        const document = await GeneratedDocument.findOne({
            _id: documentId,
            user: req.user._id
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found'
            });
        }

        const outputDir = process.env.OUTPUT_DIR || './output';
        const fileExtension = format === 'docx' ? 'docx' : 'pdf';
        let filePath = path.join(outputDir, `${documentId}.${fileExtension}`);

        // Check alternative path for DOCX
        if (format === 'docx' && !fs.existsSync(filePath)) {
            filePath = path.join(outputDir, `${documentId}_docx.docx`);
        }

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                error: 'File not found. Please generate it first.'
            });
        }

        // Set headers for download
        res.setHeader('Content-Type', format === 'docx'
            ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            : 'application/pdf'
        );
        res.setHeader('Content-Disposition', `attachment; filename="assignment.${fileExtension}"`);

        // Stream file to response
        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);

    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to download file'
        });
    }
});

module.exports = router;
