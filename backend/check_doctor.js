require('dotenv').config();
const mongoose = require('mongoose');

async function checkDoctor() {
  await mongoose.connect(process.env.MONGODB_URI);
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  
  const doctor = await User.findOne({ email: 'doctor@clinic.com' }).lean();
  console.log(JSON.stringify(doctor, null, 2));
  
  mongoose.disconnect();
}
checkDoctor();
