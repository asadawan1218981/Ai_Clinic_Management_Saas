const User = require('../../../models/User');
const { sendSuccess, sendError } = require('../../../utils/response');

// @desc    Get all doctors in a clinic
// @route   GET /api/v1/users/doctors
// @access  Private
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await User.find({ clinicId: req.user.clinicId, role: 'Doctor' })
      .select('-passwordHash -refreshToken');
    sendSuccess(res, 200, 'Doctors fetched successfully', doctors);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all staff in a clinic (Admin)
// @route   GET /api/v1/users/staff
// @access  Private (Admin)
const getAllStaff = async (req, res, next) => {
  try {
    const staff = await User.find({ clinicId: req.user.clinicId, role: { $in: ['Doctor', 'Receptionist', 'Admin'] } })
      .select('-passwordHash -refreshToken');
    sendSuccess(res, 200, 'Staff fetched successfully', staff);
  } catch (error) {
    next(error);
  }
};

// @desc    Invite a new staff member (Admin)
// @route   POST /api/v1/users/invite
// @access  Private (Admin)
const inviteStaff = async (req, res, next) => {
  try {
    const { email, firstName, lastName, role, password } = req.body;

    if (!['Doctor', 'Receptionist'].includes(role)) {
      return sendError(res, 400, 'Invalid role for staff invitation');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendError(res, 400, 'User with this email already exists');
    }

    const newUser = await User.create({
      email,
      passwordHash: password, // For now, admin sets a temp password
      role,
      clinicId: req.user.clinicId,
      profile: { firstName, lastName }
    });

    sendSuccess(res, 201, 'Staff invited successfully', {
      _id: newUser._id,
      email: newUser.email,
      role: newUser.role,
      profile: newUser.profile
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  getAllStaff,
  inviteStaff
};
