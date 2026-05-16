const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const PLAN_LIMITS = {
  Basic: {
    maxDoctors: 5,
    maxReceptionists: 3,
    maxPatients: 1000,
    storageGB: 5
  },
  Premium: {
    maxDoctors: 25,
    maxReceptionists: 15,
    maxPatients: 10000,
    storageGB: 50
  },
  Enterprise: {
    maxDoctors: Infinity,
    maxReceptionists: Infinity,
    maxPatients: Infinity,
    storageGB: Infinity
  }
};

const createCheckoutSession = async (clinicId, plan, email) => {
  // Mock price IDs for demonstration
  const priceIds = {
    Basic: 'price_basic_123',
    Premium: 'price_premium_123',
    Enterprise: 'price_enterprise_123'
  };

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    customer_email: email,
    client_reference_id: clinicId.toString(),
    line_items: [
      {
        price: priceIds[plan],
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${process.env.FRONTEND_URL}/admin/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/admin/billing?canceled=true`,
  });

  return session;
};

module.exports = {
  stripe,
  PLAN_LIMITS,
  createCheckoutSession
};
