const Appointment = require('../../../models/Appointment');
const { sendSuccess, sendError } = require('../../../utils/response');

// @desc    Book a new appointment
// @route   POST /api/v1/appointments
// @access  Private (Receptionist)
const bookAppointment = async (req, res, next) => {
  try {
    const { patientId, doctorId, date, timeSlot, reason } = req.body;

    // Get the highest queue number for this doctor on this date
    const lastAppointment = await Appointment.findOne({ 
      clinicId: req.user.clinicId, 
      doctorId, 
      date 
    }).sort('-queueNumber');

    const queueNumber = lastAppointment ? lastAppointment.queueNumber + 1 : 1;

    const appointment = await Appointment.create({
      clinicId: req.user.clinicId,
      patientId,
      doctorId,
      date,
      timeSlot,
      reason,
      queueNumber
    });

    // Emit socket event to update the live queue
    const io = req.app.get('io');
    if (io) {
      io.emit(`queue-update-${req.user.clinicId}-${doctorId}`);
      // Notify the specific patient in real-time
      io.emit(`patient-update-${req.user.clinicId}-${patientId}`);
    }

    sendSuccess(res, 201, 'Appointment booked successfully', { appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status
// @route   PATCH /api/v1/appointments/:id/status
// @access  Private (Receptionist, Doctor)
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findOne({ 
      _id: req.params.id, 
      clinicId: req.user.clinicId 
    });

    if (!appointment) {
      return sendError(res, 404, 'Appointment not found');
    }

    appointment.status = status;
    await appointment.save();

    // Emit socket event for queue/status updates
    const io = req.app.get('io');
    if (io) {
      io.emit(`queue-update-${req.user.clinicId}-${appointment.doctorId}`);
      // Notify the specific patient in real-time
      io.emit(`patient-update-${req.user.clinicId}-${appointment.patientId}`);
    }

    sendSuccess(res, 200, 'Status updated', { appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get queue for a doctor on a specific date
// @route   GET /api/v1/appointments/queue?doctorId=123&date=YYYY-MM-DD
// @access  Private
const getQueue = async (req, res, next) => {
  try {
    let { doctorId, date } = req.query;

    // Strict RBAC: Doctors can ONLY query their own queue
    if (req.user.role === 'Doctor') {
      doctorId = req.user._id;
    }

    const query = { clinicId: req.user.clinicId, doctorId };
    if (date) {
      // Ensure date comparison works correctly based on your timezone needs
      query.date = new Date(date); 
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'profile.firstName profile.lastName email')
      .sort('queueNumber');

    sendSuccess(res, 200, 'Queue fetched successfully', appointments);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookAppointment,
  updateStatus,
  getQueue
};
