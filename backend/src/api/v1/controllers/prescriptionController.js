const Prescription = require('../../../models/Prescription');
const Appointment = require('../../../models/Appointment');
const PatientRecord = require('../../../models/PatientRecord');
const { generateDiagnosisAssist, generatePatientExplanation } = require('../../../services/aiService');
const { generateAndUploadPDF } = require('../../../services/pdfService');
const { sendSuccess, sendError } = require('../../../utils/response');
const logger = require('../../../utils/logger');

// @desc    Get AI diagnosis assistance
// @route   POST /api/v1/prescriptions/ai-assist
// @access  Private (Doctor)
const getAIAssist = async (req, res, next) => {
  logger.info('--- Controller: getAIAssist Initiated ---');
  try {
    const { patientId, currentSymptoms } = req.body;
    logger.debug(`Payload received: patientId=${patientId}, currentSymptoms="${currentSymptoms}"`);
    
    if (!patientId || !currentSymptoms) {
      return sendError(res, 400, 'patientId and currentSymptoms are required');
    }

    // Retrieve patient history
    const patientRecord = await PatientRecord.findOne({ userId: patientId, clinicId: req.user.clinicId });
    const medicalHistory = patientRecord ? patientRecord.medicalHistory : '';
    logger.debug(`Found patient record: ${!!patientRecord}, History length: ${medicalHistory?.length || 0}`);

    const aiSuggestion = await generateDiagnosisAssist(medicalHistory, currentSymptoms);
    
    logger.info('AI Assist completed successfully');
    sendSuccess(res, 200, 'AI Assist generated', { suggestion: aiSuggestion });
  } catch (error) {
    logger.error('Controller getAIAssist Error:', error.message);
    if (error.message.includes('API Key') || error.message.includes('Quota')) {
      return sendError(res, 503, error.message);
    }
    next(error);
  }
};

// @desc    Create a prescription
// @route   POST /api/v1/prescriptions
// @access  Private (Doctor)
const createPrescription = async (req, res, next) => {
  logger.info('--- Controller: createPrescription Initiated ---');
  try {
    const { appointmentId, patientId, diagnosis, medications, notes } = req.body;
    logger.debug('Prescription Payload:', { appointmentId, patientId, diagnosis, medications, notes, user: req.user._id });

    if (!appointmentId || !patientId || !diagnosis) {
      return sendError(res, 400, 'appointmentId, patientId, and diagnosis are required');
    }

    // Verify appointment
    const appointment = await Appointment.findOne({ _id: appointmentId, doctorId: req.user._id, clinicId: req.user.clinicId });
    if (!appointment) {
      logger.warn(`Appointment not found or not authorized. appointmentId=${appointmentId}, doctorId=${req.user._id}`);
      return sendError(res, 404, 'Appointment not found or not authorized');
    }

    logger.info('Generating AI Explanation for Patient...');
    let aiExplanation = '';
    try {
      aiExplanation = await generatePatientExplanation(diagnosis, medications);
    } catch (aiErr) {
      logger.warn('AI Explanation failed, continuing without it:', aiErr.message);
    }

    logger.info('Generating PDF...');
    const pdfUrl = await generateAndUploadPDF({
      patientId,
      doctorId: req.user._id,
      diagnosis,
      medications,
      notes,
      aiAnalysis: aiExplanation
    });
    logger.info(`PDF Generated: ${pdfUrl}`);

    logger.info('Saving Prescription to MongoDB...');
    const prescription = await Prescription.create({
      clinicId: req.user.clinicId,
      appointmentId,
      doctorId: req.user._id,
      patientId,
      diagnosis,
      medications,
      notes,
      aiAnalysis: aiExplanation,
      pdfUrl
    });
    logger.info(`Prescription Saved. ID: ${prescription._id}`);

    logger.info('Updating Appointment Status...');
    appointment.status = 'Completed';
    await appointment.save();

    logger.info('Emitting Socket Queue Update...');
    const io = req.app.get('io');
    if (io) {
      io.emit(`queue-update-${req.user.clinicId}-${req.user._id}`);
      // Notify the specific patient in real-time
      io.emit(`patient-update-${req.user.clinicId}-${patientId}`);
    } else {
      logger.warn('Socket.io instance not found on req.app');
    }

    logger.info('createPrescription Completed successfully');
    sendSuccess(res, 201, 'Prescription created successfully', { prescription });
  } catch (error) {
    logger.error('Controller createPrescription Error:', error.message);
    logger.error('Stack Trace:', error.stack);
    
    // Bubble up meaningful errors
    if (error.message.includes('PDF Generation Crash') || error.message.includes('Cloudinary')) {
      return sendError(res, 500, error.message);
    }
    next(error);
  }
};

module.exports = {
  getAIAssist,
  createPrescription
};
