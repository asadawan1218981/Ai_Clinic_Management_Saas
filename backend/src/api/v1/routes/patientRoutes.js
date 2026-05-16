const express = require('express');
const router = express.Router();
const { registerPatient, searchPatients, getPatientHistory } = require('../controllers/patientController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/', protect, authorize('Receptionist', 'Admin'), registerPatient);
router.get('/', protect, authorize('Receptionist', 'Doctor', 'Admin'), searchPatients);
router.get('/:id/history', protect, authorize('Doctor', 'Patient', 'Admin'), getPatientHistory);

module.exports = router;
