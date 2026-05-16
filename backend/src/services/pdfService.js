const PDFDocument = require('pdfkit');
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const generateAndUploadPDF = async (prescriptionData) => {
  logger.info('--- PDF Service: generateAndUploadPDF Initiated ---');
  logger.debug('Prescription Data for PDF:', { ...prescriptionData, aiAnalysis: prescriptionData.aiAnalysis ? 'PRESENT' : 'NONE' });

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      let buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        logger.info(`PDF generated successfully in memory. Size: ${pdfData.length} bytes`);

        // Check if Cloudinary is configured
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_CLOUD_NAME === '...') {
          logger.warn('Cloudinary environment variables missing or invalid. Falling back to local storage.');
          
          const uploadsDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'prescriptions');
          if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
          }

          const filename = `prescription_${prescriptionData.patientId}_${Date.now()}.pdf`;
          const filePath = path.join(uploadsDir, filename);
          
          fs.writeFileSync(filePath, pdfData);
          logger.info(`PDF saved locally at: ${filePath}`);
          
          // Return a relative URL that the frontend can access (assuming public is served statically)
          return resolve(`http://localhost:5000/uploads/prescriptions/${filename}`);
        }

        // Upload to Cloudinary using streamifier
        logger.info('Starting Cloudinary upload stream...');
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'prescriptions',
            resource_type: 'raw',
            format: 'pdf',
            access_mode: 'authenticated'
          },
          (error, result) => {
            if (error) {
              logger.error('Cloudinary Upload Error:', error);
              return reject(new Error(`Cloudinary Upload Failed: ${error.message}`));
            }
            logger.info(`Cloudinary Upload Success: ${result.secure_url}`);
            resolve(result.secure_url);
          }
        );

        streamifier.createReadStream(pdfData).pipe(uploadStream);
      });

      // --- Build the PDF content ---
      doc.fontSize(20).text('Clinic Prescription', { align: 'center' });
      doc.moveDown();

      doc.fontSize(12).text(`Date: ${new Date().toLocaleDateString()}`);
      doc.text(`Patient ID: ${prescriptionData.patientId}`);
      doc.text(`Doctor ID: ${prescriptionData.doctorId}`);
      doc.moveDown();

      doc.fontSize(16).text('Diagnosis');
      doc.fontSize(12).text(prescriptionData.diagnosis);
      doc.moveDown();

      doc.fontSize(16).text('Medications');
      if (Array.isArray(prescriptionData.medications)) {
        prescriptionData.medications.forEach(med => {
          doc.fontSize(12).text(`- ${med.name} | ${med.dosage} | ${med.frequency} | ${med.duration}`);
        });
      }
      doc.moveDown();

      doc.fontSize(16).text('Notes');
      doc.fontSize(12).text(prescriptionData.notes || 'None');
      doc.moveDown();

      if (prescriptionData.aiAnalysis) {
        doc.fontSize(16).text('AI Explanation');
        doc.fontSize(12).text(prescriptionData.aiAnalysis);
      }

      doc.end();
    } catch (error) {
      logger.error('PDF Generation Crash:', error);
      reject(new Error(`PDF Generation Crash: ${error.message}`));
    }
  });
};

module.exports = {
  generateAndUploadPDF
};
