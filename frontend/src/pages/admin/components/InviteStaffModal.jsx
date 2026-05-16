import { useState } from 'react';
import { useInviteStaffMutation } from '../../../store/api/apiSlice';
import { toast } from 'sonner';

export const InviteStaffModal = ({ isOpen, onClose }) => {
  const [inviteStaff, { isLoading }] = useInviteStaffMutation();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'Doctor',
    password: ''
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await inviteStaff(formData).unwrap();
      toast.success(`${formData.role} invited successfully!`);
      onClose();
    } catch (err) {
      toast.error(err.data?.message || 'Failed to invite staff');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background w-full max-w-md rounded-lg shadow-xl p-6 relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-4">Invite New Staff</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <input 
                type="text" 
                name="firstName" 
                required 
                className="w-full p-2 border rounded-md bg-card" 
                onChange={handleChange} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <input 
                type="text" 
                name="lastName" 
                required 
                className="w-full p-2 border rounded-md bg-card" 
                onChange={handleChange} 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input 
              type="email" 
              name="email" 
              required 
              className="w-full p-2 border rounded-md bg-card" 
              onChange={handleChange} 
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select 
              name="role" 
              className="w-full p-2 border rounded-md bg-card" 
              onChange={handleChange}
              value={formData.role}
            >
              <option value="Doctor">Doctor</option>
              <option value="Receptionist">Receptionist</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Temporary Password</label>
            <input 
              type="password" 
              name="password" 
              required 
              className="w-full p-2 border rounded-md bg-card" 
              onChange={handleChange} 
            />
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 mr-2 border rounded-md"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isLoading} 
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md disabled:opacity-50"
            >
              {isLoading ? 'Inviting...' : 'Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
