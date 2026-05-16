import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useGetQueueQuery, useUpdateAppointmentStatusMutation } from '../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ConsultationPanel } from './components/ConsultationPanel';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';

const DoctorDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeAppointment, setActiveAppointment] = useState(null);

  const { data: queueResponse, isLoading, refetch } = useGetQueueQuery({ doctorId: user?._id, date }, { skip: !user?._id });
  const [updateStatus] = useUpdateAppointmentStatusMutation();

  const queue = queueResponse?.data || [];

  useEffect(() => {
    if (!user?._id) return;
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000');
    socket.on(`queue-update-${user.clinicId}-${user._id}`, () => refetch());
    return () => socket.disconnect();
  }, [user?._id, user?.clinicId, refetch]);

  const handleStartConsultation = async (apt) => {
    await updateStatus({ id: apt._id, status: 'InProgress' });
    setActiveAppointment(apt);
  };

  if (activeAppointment) {
    return <ConsultationPanel appointment={activeAppointment} onComplete={() => setActiveAppointment(null)} />;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center bg-card p-4 rounded-lg shadow-sm border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome, Dr. {user?.profile?.lastName}</h2>
          <p className="text-muted-foreground">Here is your schedule for today.</p>
        </div>
        <input 
          type="date" 
          className="border rounded-md p-2 text-sm bg-background shadow-sm" 
          value={date} 
          onChange={(e) => setDate(e.target.value)} 
        />
      </div>

      <Card className="hover:shadow-md transition-shadow border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle>Daily Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-10 bg-muted rounded w-full"></div>
              <div className="h-10 bg-muted rounded w-full"></div>
              <div className="h-10 bg-muted rounded w-full"></div>
            </div>
          ) : queue.length === 0 ? (
            <div className="text-center p-12 flex flex-col items-center justify-center border-2 border-dashed rounded-lg bg-muted/10">
              <span className="text-4xl mb-4">🩺</span>
              <h3 className="text-lg font-medium text-foreground">No Appointments</h3>
              <p className="text-sm text-muted-foreground">You have no appointments scheduled for this date.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Queue #</th>
                    <th className="px-4 py-3 font-semibold">Patient Name</th>
                    <th className="px-4 py-3 font-semibold">Time Slot</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((apt) => (
                    <tr key={apt._id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-bold text-lg text-primary">{apt.queueNumber}</td>
                      <td className="px-4 py-3 font-medium">{apt.patientId?.profile?.firstName} {apt.patientId?.profile?.lastName}</td>
                      <td className="px-4 py-3">{apt.timeSlot}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                          apt.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                          apt.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {apt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                          <Button size="sm" onClick={() => handleStartConsultation(apt)} className="transition-transform hover:scale-105">
                            {apt.status === 'InProgress' ? 'Resume' : 'Start'}
                          </Button>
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
    </motion.div>
  );
};

export default DoctorDashboard;
