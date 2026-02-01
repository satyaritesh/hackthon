const PDFServicesSdk = require('@adobe/pdfservices-node-sdk');
const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');
const fs = require('fs');
const path = require('path');
const GeneratedDocument = require('../models/GeneratedDocument');

/**
 * Generate PDF from HTML content using Adobe PDF Services
 */
async function generatePDF(documentId, userId) {
    try {
        const document = await GeneratedDocument.findOne({
            _id: documentId,
            user: userId
        }).populate('assignment');

        if (!document) {
            throw new Error('Document not found');
        }

        // Convert content to HTML
        const htmlContent = convertToHTML(document.content, document.assignment);

        // Create output directory if it doesn't exist
        const outputDir = process.env.OUTPUT_DIR || './output';
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Create temp HTML file
        const tempHtmlPath = path.join(outputDir, `temp_${documentId}.html`);
        const outputPdfPath = path.join(outputDir, `${documentId}.pdf`);

        fs.writeFileSync(tempHtmlPath, htmlContent);

        // Initialize Adobe PDF Services
        const credentials = PDFServicesSdk.Credentials
            .servicePrincipalCredentialsBuilder()
            .withClientId(process.env.ADOBE_PDF_CLIENT_ID)
            .withClientSecret(process.env.ADOBE_PDF_CLIENT_SECRET)
            .build();

        const executionContext = PDFServicesSdk.ExecutionContext.create(credentials);
        const htmlToPDFOperation = PDFServicesSdk.CreatePDF.Operation.createNew();

        const input = PDFServicesSdk.FileRef.createFromLocalFile(tempHtmlPath);
        htmlToPDFOperation.setInput(input);

        // Execute the operation
        const result = await htmlToPDFOperation.execute(executionContext);
        await result.saveAsFile(outputPdfPath);

        // Clean up temp HTML file
        fs.unlinkSync(tempHtmlPath);

        // Update document with file paths
        document.filePath = outputPdfPath;
        document.fileUrl = `/downloads/${documentId}.pdf`;
        await document.save();

        return {
            success: true,
            filePath: outputPdfPath,
            fileUrl: document.fileUrl
        };

    } catch (error) {
        console.error('PDF generation error:', error);
        throw new Error('Failed to generate PDF');
    }
}

/**
 * Generate DOCX file using docx library
 */
async function generateDOCX(documentId, userId) {
    try {
        const document = await GeneratedDocument.findOne({
            _id: documentId,
            user: userId
        }).populate('assignment');

        if (!document) {
            throw new Error('Document not found');
        }

        // Parse content into paragraphs
        const paragraphs = parseContentToParagraphs(document.content, document.assignment);

        // Create DOCX document
        const doc = new Document({
            sections: [{
                properties: {},
                children: paragraphs
            }]
        });

        // Create output directory if it doesn't exist
        const outputDir = process.env.OUTPUT_DIR || './output';
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputDocxPath = path.join(outputDir, `${documentId}.docx`);

        // Generate DOCX file
        const buffer = await Packer.toBuffer(doc);
        fs.writeFileSync(outputDocxPath, buffer);

        // Update document with file paths
        const docxFilePath = outputDocxPath.replace('.pdf', '_docx.docx');
        fs.renameSync(outputDocxPath, docxFilePath);

        return {
            success: true,
            filePath: docxFilePath,
            fileUrl: `/downloads/${documentId}.docx`
        };

    } catch (error) {
        console.error('DOCX generation error:', error);
        throw new Error('Failed to generate DOCX');
    }
}

/**
 * Convert content to HTML format for PDF generation
 */
function convertToHTML(content, assignment) {
    const title = assignment?.title || 'Assignment';
    const courseName = assignment?.courseName || '';
    const studentName = 'Student'; // You can get this from user data

    // Basic HTML template with styling
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Arial', sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
      border-bottom: 2px solid #1967D2;
      padding-bottom: 20px;
    }
    h1 {
      color: #1967D2;
      font-size: 28px;
      margin-bottom: 10px;
    }
    .course {
      color: #666;
      font-size: 14px;
      margin-bottom: 5px;
    }
    .date {
      color: #999;
      font-size: 12px;
    }
    .content {
      white-space: pre-wrap;
      font-size: 14px;
      line-height: 1.8;
    }
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      text-align: center;
      color: #999;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${title}</h1>
    ${courseName ? `<div class="course">${courseName}</div>` : ''}
    <div class="date">Generated on ${new Date().toLocaleDateString()}</div>
  </div>
  
  <div class="content">
${content}
  </div>
  
  <div class="footer">
    Generated with AssignMate - AI-Powered Assignment Assistant
  </div>
</body>
</html>
  `;
}

/**
 * Parse content into DOCX paragraphs
 */
function parseContentToParagraphs(content, assignment) {
    const paragraphs = [];

    // Add title
    if (assignment?.title) {
        paragraphs.push(
            new Paragraph({
                text: assignment.title,
                heading: HeadingLevel.HEADING_1,
                spacing: { after: 200 }
            })
        );
    }

    // Add course name
    if (assignment?.courseName) {
        paragraphs.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: assignment.courseName,
                        italics: true,
                        size: 20
                    })
                ],
                spacing: { after: 400 }
            })
        );
    }

    // Split content into paragraphs and add them
    const contentParagraphs = content.split('\n\n');

    contentParagraphs.forEach(para => {
        if (para.trim()) {
            // Check if it's a heading (starts with # or is short and bold-like)
            const isHeading = para.trim().startsWith('#') ||
                (para.length < 50 && para.trim().match(/^[A-Z].+:?$/));

            if (isHeading) {
                const headingText = para.replace(/^#+\s*/, '').trim();
                paragraphs.push(
                    new Paragraph({
                        text: headingText,
                        heading: HeadingLevel.HEADING_2,
                        spacing: { before: 240, after: 120 }
                    })
                );
            } else {
                paragraphs.push(
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: para.trim(),
                                size: 24
                            })
                        ],
                        spacing: { after: 120 }
                    })
                );
            }
        }
    });

    // Add footer
    paragraphs.push(
        new Paragraph({
            children: [
                new TextRun({
                    text: '\nGenerated with AssignMate - AI-Powered Assignment Assistant',
                    italics: true,
                    size: 18,
                    color: '999999'
                })
            ],
            spacing: { before: 600 }
        })
    );

    return paragraphs;
}

/**
 * Delete generated files
 */
async function deleteDocumentFiles(documentId) {
    try {
        const outputDir = process.env.OUTPUT_DIR || './output';
        const pdfPath = path.join(outputDir, `${documentId}.pdf`);
        const docxPath = path.join(outputDir, `${documentId}.docx`);
        const altDocxPath = path.join(outputDir, `${documentId}_docx.docx`);

        // Delete files if they exist
        [pdfPath, docxPath, altDocxPath].forEach(filePath => {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

        return { success: true };
    } catch (error) {
        console.error('Delete files error:', error);
        return { success: false, error: error.message };
    }
}

module.exports = {
    generatePDF,
    generateDOCX,
    deleteDocumentFiles
};
