const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const logger = require('./utils/logger');
const { errorHandler, notFoundHandler } = require('./api/v1/middlewares/errorMiddleware');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet({ crossOriginResourcePolicy: false })); // allow loading static files
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

// Morgan structured logging using winston
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

const authRoutes = require('./api/v1/routes/authRoutes');
const clinicRoutes = require('./api/v1/routes/clinicRoutes');
const prescriptionRoutes = require('./api/v1/routes/prescriptionRoutes');
const appointmentRoutes = require('./api/v1/routes/appointmentRoutes');
const patientRoutes = require('./api/v1/routes/patientRoutes');
const userRoutes = require('./api/v1/routes/userRoutes');

// Routes Placeholder
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/clinics', clinicRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/users', userRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
