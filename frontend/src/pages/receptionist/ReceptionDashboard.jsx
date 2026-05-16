import { useState } from 'react';
import { PatientRegistrationForm } from './components/PatientRegistrationForm';
import { AppointmentBookingForm } from './components/AppointmentBookingForm';
import { LiveQueue } from './components/LiveQueue';

const ReceptionDashboard = () => {
  const [selectedPatientForBooking, setSelectedPatientForBooking] = useState(null);

  const handlePatientRegistered = (patient) => {
    setSelectedPatientForBooking(patient);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Receptionist Portal</h2>
          <p className="text-muted-foreground">Manage registrations, appointments, and live queues.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="space-y-6 col-span-1">
          <AppointmentBookingForm prefilledPatient={selectedPatientForBooking} />
          <PatientRegistrationForm onSuccess={handlePatientRegistered} />
        </div>

        {/* Right Column - Live Queue */}
        <div className="col-span-1 md:col-span-2">
          <LiveQueue />
        </div>
      </div>
    </div>
  );
};

export default ReceptionDashboard;
