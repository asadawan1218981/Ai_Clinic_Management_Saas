const mongoose = require('mongoose');
const { encryptPHI, decryptPHI } = require('../utils/crypto');

const prescriptionSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Encrypted PHI field
  diagnosis: { 
    type: String, 
    required: true,
    set: encryptPHI,
    get: decryptPHI 
  },
  
  medications: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    duration: { type: String }
  }],
  
  notes: {
    type: String,
    set: encryptPHI,
    get: decryptPHI
  },
  
  aiAnalysis: { type: String }, // Store AI context/reasoning if needed
  pdfUrl: { type: String }, // Cloudinary secure URL
  
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { 
  timestamps: true,
  toJSON: { getters: true },
  toObject: { getters: true }
});

prescriptionSchema.pre('find', function() {
  this.where({ isDeleted: false });
});
prescriptionSchema.pre('findOne', function() {
  this.where({ isDeleted: false });
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
