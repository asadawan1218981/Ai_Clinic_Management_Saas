import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { useGetQueueQuery, useUpdateAppointmentStatusMutation, useGetDoctorsQuery } from '../../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

export const LiveQueue = () => {
  const { user } = useSelector(state => state.auth);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: doctorsResponse } = useGetDoctorsQuery();
  const { data: queueResponse, isLoading, refetch } = useGetQueueQuery({ doctorId: selectedDoctor, date }, { skip: !selectedDoctor });
  const [updateStatus] = useUpdateAppointmentStatusMutation();

  const doctors = doctorsResponse?.data || [];
  const queue = queueResponse?.data || [];

  useEffect(() => {
    if (!selectedDoctor || !user?.clinicId) return;

    const socket = io(import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000');
    
    // Listen for updates specific to this clinic and doctor
    socket.on(`queue-update-${user.clinicId}-${selectedDoctor}`, () => {
      refetch();
    });

    return () => socket.disconnect();
  }, [selectedDoctor, user?.clinicId, refetch]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Live Queue Management</CardTitle>
        <div className="flex space-x-2">
          <input type="date" className="border rounded p-1 text-sm" value={date} onChange={(e) => setDate(e.target.value)} />
          <select 
            className="border rounded p-1 text-sm"
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
          >
            <option value="">Select Doctor</option>
            {doctors?.map(d => (
              <option key={d._id} value={d._id}>Dr. {d.profile.lastName}</option>
            ))}
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {!selectedDoctor ? (
          <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-md bg-muted/10 mt-4">Select a doctor to view their queue.</div>
        ) : isLoading ? (
          <div className="animate-pulse space-y-4 mt-4">
            <div className="h-10 bg-muted rounded"></div>
            <div className="h-10 bg-muted rounded"></div>
          </div>
        ) : queue?.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground border-2 border-dashed rounded-md bg-muted/10 mt-4">No appointments found for this date.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-4 py-3">Queue #</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Time Slot</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {queue?.map((apt) => (
                  <tr key={apt._id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-semibold text-lg">{apt.queueNumber}</td>
                    <td className="px-4 py-3">{apt.patientId?.profile?.firstName} {apt.patientId?.profile?.lastName}</td>
                    <td className="px-4 py-3">{apt.timeSlot}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      {apt.status === 'Scheduled' && (
                        <Button size="sm" onClick={() => handleStatusChange(apt._id, 'InProgress')}>Send In</Button>
                      )}
                      {apt.status === 'Scheduled' && (
                        <Button size="sm" variant="destructive" onClick={() => handleStatusChange(apt._id, 'NoShow')}>No Show</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
