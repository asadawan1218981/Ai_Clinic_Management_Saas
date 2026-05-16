const express = require('express');
const router = express.Router();
const { getAIAssist, createPrescription } = require('../controllers/prescriptionController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/ai-assist', protect, authorize('Doctor'), getAIAssist);
router.post('/', protect, authorize('Doctor'), createPrescription);

module.exports = router;
