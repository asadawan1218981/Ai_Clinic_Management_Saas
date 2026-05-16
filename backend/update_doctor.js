require('dotenv').config();
const mongoose = require('mongoose');

async function updateDoctor() {
  await mongoose.connect(process.env.MONGODB_URI);
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  
  await User.updateOne({ email: 'doctor@clinic.com' }, { $set: { 'profile.firstName': 'Demo', 'profile.lastName': 'Doctor' } });
  console.log('Updated doctor name in DB');
  
  mongoose.disconnect();
}
updateDoctor();
