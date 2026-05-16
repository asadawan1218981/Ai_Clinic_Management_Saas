import { useState } from 'react';
import { useBookAppointmentMutation, useGetDoctorsQuery, useSearchPatientsQuery } from '../../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';

import { toast } from 'sonner';

export const AppointmentBookingForm = ({ prefilledPatient }) => {
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(prefilledPatient || null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');

  const { data: patientsResponse, isLoading: searchingPatients } = useSearchPatientsQuery(patientSearch, { skip: !patientSearch || patientSearch.length < 3 });
  const { data: doctorsResponse } = useGetDoctorsQuery();
  const [bookAppointment, { isLoading }] = useBookAppointmentMutation();

  const patients = patientsResponse?.data || [];
  const doctors = doctorsResponse?.data || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !selectedDoctor || !timeSlot) return toast.error('Missing fields');
    try {
      await bookAppointment({
        patientId: selectedPatient._id,
        doctorId: selectedDoctor,
        date,
        timeSlot,
        reason
      }).unwrap();
      // Reset
      setSelectedPatient(null);
      setPatientSearch('');
      setTimeSlot('');
      setReason('');
      toast.success('Appointment Booked Successfully');
    } catch (error) {
      toast.error('Failed to book appointment');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Book Appointment</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="booking-form" onSubmit={handleSubmit} className="space-y-4">
          
          {/* Patient Selection */}
          {!selectedPatient ? (
            <div className="space-y-2">
              <Input 
                placeholder="Search Patient by Name/Email..." 
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
              />
              {patients?.length > 0 && (
                <div className="border rounded-md max-h-32 overflow-y-auto p-2 bg-background">
                  {patients.map(p => (
                    <div 
                      key={p._id} 
                      className="cursor-pointer p-2 hover:bg-accent hover:text-accent-foreground text-sm rounded"
                      onClick={() => { setSelectedPatient(p); setPatientSearch(''); }}
                    >
                      {p.profile.firstName} {p.profile.lastName} ({p.email})
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex justify-between items-center p-3 border rounded-md bg-muted/50">
              <span className="text-sm font-medium">Selected: {selectedPatient.profile.firstName} {selectedPatient.profile.lastName}</span>
              <Button size="sm" variant="ghost" onClick={() => setSelectedPatient(null)}>Change</Button>
            </div>
          )}

          {/* Doctor Selection */}
          <select 
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            required
          >
            <option value="">Select Doctor</option>
            {doctors?.map(d => (
              <option key={d._id} value={d._id}>Dr. {d.profile.firstName} {d.profile.lastName}</option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-4">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            <select 
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              <option value="">Select Time</option>
              <option value="10:00 AM">10:00 AM</option>
              <option value="10:30 AM">10:30 AM</option>
              <option value="11:00 AM">11:00 AM</option>
              <option value="11:30 AM">11:30 AM</option>
              <option value="Walk-in">Walk-in</option>
            </select>
          </div>

          <Input placeholder="Reason for visit" value={reason} onChange={(e) => setReason(e.target.value)} />
        </form>
      </CardContent>
      <CardFooter>
        <Button form="booking-form" type="submit" disabled={isLoading || !selectedPatient} className="w-full">
          {isLoading ? 'Booking...' : 'Book Appointment'}
        </Button>
      </CardFooter>
    </Card>
  );
};
