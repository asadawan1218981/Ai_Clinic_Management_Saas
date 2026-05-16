require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Clinic = require('../models/Clinic');
const PatientRecord = require('../models/PatientRecord');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  try {
    // 1. Wipe database collections
    console.log('Wiping existing data...');
    await User.deleteMany({});
    await Clinic.deleteMany({});
    await PatientRecord.deleteMany({});
    await Appointment.deleteMany({});
    await Prescription.deleteMany({});

    // 2. Create a Clinic
    console.log('Creating Clinic...');
    const clinic = await Clinic.create({
      name: 'Main AI Healthcare Clinic',
      address: '123 Health Ave, Medical City',
      contactEmail: 'info@ai-clinic.com',
      contactPhone: '1-800-555-0000',
      subscriptionPlan: 'Premium',
      subscriptionStatus: 'active'
    });

    // 3. Password hash
    const passwordHash = 'Password123!';

    // 4. Create 5 specific test users
    console.log('Seeding 5 specific test users...');
    
    // SuperAdmin (No clinicId necessary or can be specific to system)
    const superAdmin = await User.create({
      email: 'superadmin@clinic.com',
      passwordHash,
      role: 'SuperAdmin',
      profile: { firstName: 'System', lastName: 'SuperAdmin', phone: '1234567890' }
    });

    // Admin
    const admin = await User.create({
      email: 'admin@clinic.com',
      passwordHash,
      role: 'Admin',
      clinicId: clinic._id,
      profile: { firstName: 'Clinic', lastName: 'Admin', phone: '1234567891' }
    });

    // Doctor
    const doctor = await User.create({
      email: 'doctor@clinic.com',
      passwordHash,
      role: 'Doctor',
      clinicId: clinic._id,
      profile: { firstName: 'Gregory', lastName: 'House', phone: '1234567892' }
    });

    // Receptionist
    const receptionist = await User.create({
      email: 'receptionist@clinic.com',
      passwordHash,
      role: 'Receptionist',
      clinicId: clinic._id,
      profile: { firstName: 'Pam', lastName: 'Beesly', phone: '1234567893' }
    });

    // Patient
    const patient = await User.create({
      email: 'patient@clinic.com',
      passwordHash,
      role: 'Patient',
      clinicId: clinic._id,
      profile: { firstName: 'John', lastName: 'Doe', phone: '1234567894' }
    });

    // Create PatientRecord for the patient
    await PatientRecord.create({
      userId: patient._id,
      clinicId: clinic._id,
      bloodGroup: 'O+',
      allergies: 'Penicillin',
      medicalHistory: 'None'
    });

    console.log('Seeding completed successfully!');
    console.log(`Test Passwords: Password123!`);
    console.log(`Roles created:
      superadmin@clinic.com (SuperAdmin)
      admin@clinic.com (Admin)
      doctor@clinic.com (Doctor)
      receptionist@clinic.com (Receptionist)
      patient@clinic.com (Patient)
    `);

    process.exit(0);
  } catch (err) {
    console.error('Failed to seed data:', err);
    process.exit(1);
  }
};

seedData();
