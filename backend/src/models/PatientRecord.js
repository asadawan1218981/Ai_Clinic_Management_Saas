const mongoose = require('mongoose');
const { encryptPHI, decryptPHI } = require('../utils/crypto');

const patientRecordSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Encrypted PHI fields
  medicalHistory: { 
    type: String, 
    set: encryptPHI,
    get: decryptPHI
  },
  allergies: { 
    type: String, 
    set: encryptPHI,
    get: decryptPHI
  },
  bloodGroup: { type: String }, // General info, may not need encryption
  emergencyContact: {
    name: { type: String },
    phone: { type: String },
    relation: { type: String }
  },

  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { 
  timestamps: true,
  toJSON: { getters: true }, // Ensure getters run on toJSON
  toObject: { getters: true }
});

patientRecordSchema.pre('find', function() {
  this.where({ isDeleted: false });
});
patientRecordSchema.pre('findOne', function() {
  this.where({ isDeleted: false });
});

module.exports = mongoose.model('PatientRecord', patientRecordSchema);
