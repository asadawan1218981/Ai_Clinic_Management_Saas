const User = require('../../../models/User');
const { generateTokens } = require('../../../utils/generateToken');
const { sendSuccess, sendError } = require('../../../utils/response');
const jwt = require('jsonwebtoken');
const authConfig = require('../../../config/auth');

// @desc    Register a new user (Usually done by admin, but keeping for dev/first admin)
// @route   POST /api/v1/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName, clinicId } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendError(res, 400, 'User already exists');
    }

    const user = await User.create({
      email,
      passwordHash: password,
      role,
      clinicId: clinicId || null,
      profile: { firstName, lastName }
    });

    const { accessToken, refreshToken } = generateTokens(user._id, user.role);
    
    // Save refresh token to user
    user.refreshToken = refreshToken;
    await user.save();

    sendSuccess(res, 201, 'User registered successfully', {
      _id: user._id,
      email: user.email,
      role: user.role,
      profile: user.profile,
      clinicId: user.clinicId,
      accessToken
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (user && (await user.comparePassword(password))) {
      const { accessToken, refreshToken } = generateTokens(user._id, user.role);
      
      user.refreshToken = refreshToken;
      await user.save();

      sendSuccess(res, 200, 'Login successful', {
        _id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        clinicId: user.clinicId,
        accessToken,
        refreshToken
      });
    } else {
      sendError(res, 401, 'Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh token
// @route   POST /api/v1/auth/refresh
// @access  Public
const refreshAuthToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return sendError(res, 401, 'No refresh token provided');
    }

    const decoded = jwt.verify(refreshToken, authConfig.refreshSecret);
    const user = await User.findById(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      return sendError(res, 401, 'Invalid refresh token');
    }

    // Secure Rotation: Issue a new pair
    const tokens = generateTokens(user._id, user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    sendSuccess(res, 200, 'Token refreshed successfully', {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    });
  } catch (error) {
    // If jwt.verify fails (e.g. expired)
    return sendError(res, 401, 'Refresh token expired or invalid');
  }
};

// @desc    Logout user & clear refresh token
// @route   POST /api/v1/auth/logout
// @access  Private
const logoutUser = async (req, res, next) => {
  try {
    const user = req.user;
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    sendSuccess(res, 200, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  refreshAuthToken,
  logoutUser
};
