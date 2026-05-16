require('dotenv').config();
const mongoose = require('mongoose');

async function inspectDB() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  const Appointment = mongoose.model('Appointment', new mongoose.Schema({}, { strict: false }));
  const Prescription = mongoose.model('Prescription', new mongoose.Schema({}, { strict: false }));

  const patients = await User.find({ role: 'Patient' }).lean();
  console.log('--- PATIENTS ---');
  patients.forEach(p => console.log(p._id, p.email));

  const appointments = await Appointment.find().lean();
  console.log('--- APPOINTMENTS ---');
  appointments.forEach(a => console.log(a._id, 'Patient:', a.patientId, 'Clinic:', a.clinicId, 'Date:', a.date));

  const prescriptions = await Prescription.find().lean();
  console.log('--- PRESCRIPTIONS ---');
  prescriptions.forEach(p => console.log(p._id, 'Patient:', p.patientId, 'Clinic:', p.clinicId));

  mongoose.disconnect();
}

inspectDB();
