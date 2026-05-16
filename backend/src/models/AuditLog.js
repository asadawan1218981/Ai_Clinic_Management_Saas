const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  clinicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clinic' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true }, // e.g., "DELETED_PATIENT", "CREATED_PRESCRIPTION"
  entityType: { type: String }, // e.g., "PatientRecord", "Appointment"
  entityId: { type: mongoose.Schema.Types.ObjectId },
  ipAddress: { type: String },
  details: { type: mongoose.Schema.Types.Mixed }, // Arbitrary JSON data about the change
  
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { timestamps: true });

// Audit logs are typically never deleted physically, soft delete applies.
auditLogSchema.pre('find', function() {
  this.where({ isDeleted: false });
});
auditLogSchema.pre('findOne', function() {
  this.where({ isDeleted: false });
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
