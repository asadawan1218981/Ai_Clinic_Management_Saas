const express = require('express');
const router = express.Router();
const { onboardClinic, createSubscriptionSession } = require('../controllers/clinicController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/onboard', onboardClinic);
router.post('/:id/subscribe', protect, authorize('Admin', 'SuperAdmin'), createSubscriptionSession);

module.exports = router;
