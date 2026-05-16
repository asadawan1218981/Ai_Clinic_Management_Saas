const User = require('../../../models/User');
const PatientRecord = require('../../../models/PatientRecord');
const Appointment = require('../../../models/Appointment');
const Prescription = require('../../../models/Prescription');
const { sendSuccess, sendError } = require('../../../utils/response');

// @desc    Register a new patient
// @route   POST /api/v1/patients
// @access  Private (Receptionist, Admin)
const registerPatient = async (req, res, next) => {
  try {
    const { email, firstName, lastName, phone, bloodGroup, allergies, medicalHistory } = req.body;

    // Check if patient already has a user account
    let user = await User.findOne({ email });

    if (!user) {
      // Create patient user without password (can set up later via email link)
      // For this demo, giving a default password
      user = await User.create({
        email,
        passwordHash: 'default123', 
        role: 'Patient',
        clinicId: req.user.clinicId,
        profile: { firstName, lastName, phone }
      });
    }

    // Check if PatientRecord already exists in this clinic
    const recordExists = await PatientRecord.findOne({ userId: user._id, clinicId: req.user.clinicId });
    if (recordExists) {
      return sendError(res, 400, 'Patient record already exists in this clinic');
    }

    const patientRecord = await PatientRecord.create({
      clinicId: req.user.clinicId,
      userId: user._id,
      bloodGroup,
      allergies, // will be encrypted via setter
      medicalHistory // will be encrypted via setter
    });

    sendSuccess(res, 201, 'Patient registered successfully', {
      user: { _id: user._id, email: user.email, profile: user.profile },
      record: patientRecord
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search patients in clinic
// @route   GET /api/v1/patients
// @access  Private (Receptionist, Doctor, Admin)
const searchPatients = async (req, res, next) => {
  try {
    const { query } = req.query; // email or name
    
    let matchQuery = { clinicId: req.user.clinicId, role: 'Patient' };

    // Strict RBAC: Doctors can ONLY search for patients they have treated/are treating
    if (req.user.role === 'Doctor') {
      const assignedPatients = await Appointment.find({ 
        doctorId: req.user._id, 
        clinicId: req.user.clinicId 
      }).distinct('patientId');
      matchQuery._id = { $in: assignedPatients };
    }

    if (query) {
      matchQuery.$or = [
        { email: { $regex: query, $options: 'i' } },
        { 'profile.firstName': { $regex: query, $options: 'i' } },
        { 'profile.lastName': { $regex: query, $options: 'i' } },
      ];
    }

    const patients = await User.find(matchQuery).select('-passwordHash -refreshToken');
    sendSuccess(res, 200, 'Patients fetched successfully', patients);
  } catch (error) {
    next(error);
  }
};

// @desc    Get patient history
// @route   GET /api/v1/patients/:id/history
// @access  Private (Doctor, Patient)
const getPatientHistory = async (req, res, next) => {
  try {
    const patientId = req.params.id;
    // For patient role, ensure they only request their own history
    if (req.user.role === 'Patient' && req.user._id.toString() !== patientId) {
      return sendError(res, 403, 'Not authorized to view this history');
    }

    // For doctor role, ensure they have an appointment with this patient
    if (req.user.role === 'Doctor') {
      const hasRelationship = await Appointment.findOne({ 
        patientId, 
        doctorId: req.user._id,
        clinicId: req.user.clinicId
      });
      if (!hasRelationship) {
        return sendError(res, 403, 'Not authorized to view this patient\'s history. You must have an assigned appointment.');
      }
    }

    // Return the full history for this patient
    const appointments = await Appointment.find({ patientId, clinicId: req.user.clinicId })
      .populate('doctorId', 'profile.firstName profile.lastName email')
      .sort('-date -timeSlot');
      
    const prescriptions = await Prescription.find({ patientId, clinicId: req.user.clinicId })
      .populate('doctorId', 'profile.firstName profile.lastName email')
      .populate('appointmentId', 'date timeSlot')
      .sort('-createdAt');

    sendSuccess(res, 200, 'History fetched successfully', { appointments, prescriptions });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerPatient,
  searchPatients,
  getPatientHistory
};
