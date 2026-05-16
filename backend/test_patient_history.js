require('dotenv').config();
const mongoose = require('mongoose');

async function testQuery() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const User = mongoose.model('User', new mongoose.Schema({
    role: String,
    clinicId: mongoose.Schema.Types.ObjectId,
    profile: Object,
    email: String
  }, { strict: false }));
  
  const Appointment = mongoose.model('Appointment', new mongoose.Schema({
    patientId: mongoose.Schema.Types.ObjectId,
    clinicId: mongoose.Schema.Types.ObjectId,
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: Date,
    timeSlot: String
  }, { strict: false }));

  const Prescription = mongoose.model('Prescription', new mongoose.Schema({
    patientId: mongoose.Schema.Types.ObjectId,
    clinicId: mongoose.Schema.Types.ObjectId,
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    createdAt: Date
  }, { strict: false }));

  // Pick a patient
  const patient = await User.findOne({ email: 'fgamil@gmail.com' }).lean();
  console.log('Testing for Patient:', patient._id, patient.clinicId);

  const req = {
    params: { id: patient._id.toString() },
    user: patient
  };

  const appointments = await Appointment.find({ patientId: req.params.id, clinicId: req.user.clinicId })
    .populate('doctorId', 'profile.firstName profile.lastName email')
    .sort('-date -timeSlot');
    
  const prescriptions = await Prescription.find({ patientId: req.params.id, clinicId: req.user.clinicId })
    .populate('doctorId', 'profile.firstName profile.lastName email')
    .populate('appointmentId', 'date timeSlot')
    .sort('-createdAt');

  console.log('Found appointments:', appointments.length);
  console.log('Found prescriptions:', prescriptions.length);
  
  if(appointments.length > 0) {
     console.log('Sample Appointment:', JSON.stringify(appointments[0], null, 2));
  }

  mongoose.disconnect();
}

testQuery();
