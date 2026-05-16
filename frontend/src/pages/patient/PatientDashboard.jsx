import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { useGetPatientHistoryQuery } from '../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Download, Calendar, Activity, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const PatientDashboard = () => {
  const { user } = useSelector(state => state.auth);
  // A patient only gets their own history
  const { data: historyResponse, isLoading, refetch } = useGetPatientHistoryQuery(user?._id, { skip: !user?._id });

  const history = historyResponse?.data || { appointments: [], prescriptions: [] };

  useEffect(() => {
    if (!user?._id || !user?.clinicId) return;

    const socket = io(import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000');
    
    // Listen for real-time updates specific to this patient
    socket.on(`patient-update-${user.clinicId}-${user._id}`, () => {
      refetch();
    });

    return () => socket.disconnect();
  }, [user?._id, user?.clinicId, refetch]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center bg-card p-4 rounded-lg shadow-sm border">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back, {user?.profile?.firstName}</h2>
          <p className="text-muted-foreground">Manage your health records and appointments.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Recent Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-12 bg-muted rounded"></div>
                <div className="h-12 bg-muted rounded"></div>
              </div>
            ) : history.appointments?.length === 0 ? (
              <div className="text-center p-8 border-2 border-dashed rounded-md bg-muted/10 text-muted-foreground">
                No appointments found.
              </div>
            ) : (
              <div className="space-y-4">
                {history.appointments?.map((apt) => (
                  <div key={apt._id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <Clock className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">{new Date(apt.date).toLocaleDateString()}</p>
                        <p className="text-sm text-muted-foreground">Dr. {apt.doctorId?.profile?.lastName} - {apt.timeSlot}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      apt.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      apt.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                      apt.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {apt.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow border-t-4 border-t-secondary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-secondary" /> Medical Records & Prescriptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-16 bg-muted rounded"></div>
                <div className="h-16 bg-muted rounded"></div>
              </div>
            ) : history.prescriptions?.length === 0 ? (
              <div className="text-center p-8 border-2 border-dashed rounded-md bg-muted/10 text-muted-foreground">
                No medical records found.
              </div>
            ) : (
              <div className="space-y-4">
                {history.prescriptions?.map((presc) => (
                  <div key={presc._id} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-lg text-primary">{presc.diagnosis}</p>
                        <p className="text-sm text-muted-foreground">Dr. {presc.doctorId?.profile?.lastName} • {new Date(presc.createdAt).toLocaleDateString()}</p>
                      </div>
                      {presc.pdfUrl && (
                        <a 
                          href={presc.pdfUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="flex items-center gap-1 text-sm bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:opacity-90 transition-opacity"
                        >
                          <Download className="w-4 h-4" /> PDF
                        </a>
                      )}
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-medium mb-1">Medications:</p>
                      <ul className="text-sm text-muted-foreground space-y-1 pl-4 list-disc">
                        {presc.medications?.map((m, i) => (
                          <li key={i}>{m.name} - {m.dosage} ({m.frequency})</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

export default PatientDashboard;
