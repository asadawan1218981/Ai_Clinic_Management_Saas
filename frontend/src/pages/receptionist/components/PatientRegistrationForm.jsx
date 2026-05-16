import { useState } from 'react';
import { useRegisterPatientMutation } from '../../../store/api/apiSlice';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { toast } from 'sonner';

export const PatientRegistrationForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bloodGroup: '',
    allergies: '',
    medicalHistory: ''
  });
  
  const [registerPatient, { isLoading, error }] = useRegisterPatientMutation();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await registerPatient(formData).unwrap();
      if (onSuccess) onSuccess(res.data?.patient?.user || res.data?.user || res.data);
      // Reset form
      setFormData({ firstName: '', lastName: '', email: '', phone: '', bloodGroup: '', allergies: '', medicalHistory: '' });
      toast.success('Patient registered successfully!');
    } catch (err) {
      toast.error(err.data?.message || 'Failed to register patient');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Register New Patient</CardTitle>
      </CardHeader>
      <CardContent>
        <form id="register-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} required />
            <Input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} required />
          </div>
          <Input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
          <Input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
          
          <div className="grid grid-cols-2 gap-4">
            <Input name="bloodGroup" placeholder="Blood Group (e.g., O+)" value={formData.bloodGroup} onChange={handleChange} />
            <Input name="allergies" placeholder="Known Allergies" value={formData.allergies} onChange={handleChange} />
          </div>
          <Input name="medicalHistory" placeholder="Past Medical History" value={formData.medicalHistory} onChange={handleChange} />
          
          {error && <p className="text-sm text-destructive">{error.data?.message || 'Registration failed'}</p>}
        </form>
      </CardContent>
      <CardFooter>
        <Button form="register-form" type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Registering...' : 'Register Patient'}
        </Button>
      </CardFooter>
    </Card>
  );
};
