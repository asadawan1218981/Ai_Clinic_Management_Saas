const express = require('express');
const router = express.Router();
const { bookAppointment, updateStatus, getQueue } = require('../controllers/appointmentController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/', protect, authorize('Receptionist', 'Admin'), bookAppointment);
router.patch('/:id/status', protect, authorize('Receptionist', 'Doctor', 'Admin'), updateStatus);
router.get('/queue', protect, getQueue);

module.exports = router;
