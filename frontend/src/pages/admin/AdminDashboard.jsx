import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { useSelector } from 'react-redux';
import { Activity, Users, CreditCard, Building2 } from 'lucide-react';
import { useGetStaffListQuery } from '../../store/api/apiSlice';
import { InviteStaffModal } from './components/InviteStaffModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const { user } = useSelector(state => state.auth);
  const { data: staffListResponse, isLoading: staffLoading } = useGetStaffListQuery(undefined, {
    skip: !user?._id
  });
  
  const staffList = staffListResponse?.data || [];

  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isSubOpen, setIsSubOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Clinic Administration</h2>
          <p className="text-muted-foreground">Manage your clinic staff, subscriptions, and analytics.</p>
        </div>
        <Button onClick={() => setIsSubOpen(true)} className="flex items-center gap-2 transition-transform hover:scale-105">
          <CreditCard className="w-4 h-4" /> Manage Subscription
        </Button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staffList.length || 0}</div>
            <p className="text-xs text-muted-foreground">Active personnel</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Patients</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground">+15% from last month</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">Premium</div>
            <p className="text-xs text-muted-foreground">Active until Dec 2026</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Staff Management</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-4 flex-1">
              {staffLoading ? (
                <div className="animate-pulse space-y-4">
                  <div className="h-10 bg-muted rounded"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </div>
              ) : staffList.length > 0 ? (
                staffList.map((staff) => (
                  <div key={staff._id} className="flex justify-between items-center py-2 border-b last:border-0 hover:bg-muted/30 transition-colors px-2 rounded-md">
                    <div>
                      <p className="font-medium">{staff.profile?.firstName} {staff.profile?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{staff.email}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      staff.role === 'Doctor' ? 'bg-blue-100 text-blue-800' :
                      staff.role === 'Receptionist' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {staff.role}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">No staff found.</div>
              )}
            </div>
            <Button variant="outline" className="w-full mt-6" onClick={() => setIsInviteOpen(true)}>
              Invite New Staff
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>System Usage</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-6">
               <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Doctors ({staffList.filter(s => s.role === 'Doctor').length} / 25)</span>
                    <span className="text-muted-foreground">
                      {Math.round((staffList.filter(s => s.role === 'Doctor').length / 25) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000 ease-out" 
                      style={{ width: `${Math.round((staffList.filter(s => s.role === 'Doctor').length / 25) * 100)}%` }}
                    ></div>
                  </div>
               </div>
               <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Storage (12GB / 50GB)</span>
                    <span className="text-muted-foreground">24%</span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-1000 ease-out" style={{ width: '24%' }}></div>
                  </div>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>

      <InviteStaffModal isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />
      <SubscriptionModal isOpen={isSubOpen} onClose={() => setIsSubOpen(false)} currentPlan="Premium" />
    </motion.div>
  );
};

export default AdminDashboard;
