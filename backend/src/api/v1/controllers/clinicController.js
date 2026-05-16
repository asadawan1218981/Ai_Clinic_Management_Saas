const Clinic = require('../../../models/Clinic');
const User = require('../../../models/User');
const { createCheckoutSession } = require('../../../services/stripeService');
const { generateTokens } = require('../../../utils/generateToken');
const { sendSuccess, sendError } = require('../../../utils/response');

// @desc    Register a new clinic and its first Admin
// @route   POST /api/v1/clinics/onboard
// @access  Public (or SuperAdmin depending on business flow)
const onboardClinic = async (req, res, next) => {
  try {
    const { clinicName, address, contact, plan, adminEmail, adminPassword, adminFirstName, adminLastName } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email: adminEmail });
    if (userExists) {
      return sendError(res, 400, 'User with this email already exists');
    }

    // Create Clinic
    const clinic = await Clinic.create({
      name: clinicName,
      address,
      contact,
      subscriptionPlan: plan || 'Basic',
      subscriptionStatus: 'trialing' // 14 day trial
    });

    // Create Admin User for this Clinic
    const adminUser = await User.create({
      email: adminEmail,
      passwordHash: adminPassword,
      role: 'Admin',
      clinicId: clinic._id,
      profile: { firstName: adminFirstName, lastName: adminLastName }
    });

    const { accessToken } = generateTokens(adminUser._id, adminUser.role);

    sendSuccess(res, 201, 'Clinic onboarded successfully', {
      clinic,
      adminUser: {
        _id: adminUser._id,
        email: adminUser.email,
        profile: adminUser.profile
      },
      accessToken
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a Stripe checkout session for subscription upgrade
// @route   POST /api/v1/clinics/:id/subscribe
// @access  Private (Admin)
const createSubscriptionSession = async (req, res, next) => {
  try {
    const { plan } = req.body;
    const clinicId = req.params.id;

    // Verify req.user is admin of this clinic
    if (req.user.clinicId.toString() !== clinicId) {
      return sendError(res, 403, 'Not authorized for this clinic');
    }

    const session = await createCheckoutSession(clinicId, plan, req.user.email);
    
    sendSuccess(res, 200, 'Subscription session created', { url: session.url });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  onboardClinic,
  createSubscriptionSession
};
