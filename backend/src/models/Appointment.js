const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic', required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, // e.g., "10:00 AM - 10:30 AM"
  status: { 
    type: String, 
    enum: ['Scheduled', 'InProgress', 'Completed', 'Cancelled', 'NoShow'],
    default: 'Scheduled'
  },
  queueNumber: { type: Number },
  reason: { type: String },

  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { timestamps: true });

// Index for quick lookup of doctor's schedule
appointmentSchema.index({ clinicId: 1, doctorId: 1, date: 1 });

appointmentSchema.pre('find', function() {
  this.where({ isDeleted: false });
});
appointmentSchema.pre('findOne', function() {
  this.where({ isDeleted: false });
});

module.exports = mongoose.model('Appointment', appointmentSchema);
