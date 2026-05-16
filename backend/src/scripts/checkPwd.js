require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkPassword = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne({ email: 'superadmin@clinic.com' });
  const isValid = await user.comparePassword('Password123!');
  console.log('Is valid:', isValid);
  process.exit(0);
}
checkPassword();
