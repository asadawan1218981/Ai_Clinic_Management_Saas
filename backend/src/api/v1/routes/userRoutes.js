const express = require('express');
const router = express.Router();
const { getDoctors, getAllStaff, inviteStaff } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.get('/doctors', protect, authorize('Receptionist', 'Admin', 'Doctor'), getDoctors);
router.get('/staff', protect, authorize('Admin', 'SuperAdmin'), getAllStaff);
router.post('/invite', protect, authorize('Admin', 'SuperAdmin'), inviteStaff);

module.exports = router;
