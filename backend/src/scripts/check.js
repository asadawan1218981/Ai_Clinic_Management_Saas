require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const users = await User.find({});
  console.log(users.map(u => ({ email: u.email, role: u.role, passwordHash: u.passwordHash })));
  process.exit(0);
}
checkDB();
