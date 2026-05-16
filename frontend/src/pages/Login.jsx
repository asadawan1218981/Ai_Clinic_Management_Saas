import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../store/slices/authSlice';
import { useLoginMutation } from '../store/api/apiSlice';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(formData).unwrap();
      
      // We expect the backend to return user and accessToken within data
      // Based on authController: { _id, email, role, profile, clinicId, accessToken }
      const authData = res.data || res;
      
      dispatch(setCredentials({
        user: { 
          _id: authData._id, 
          email: authData.email, 
          role: authData.role, 
          profile: authData.profile, 
          clinicId: authData.clinicId 
        },
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken
      }));

      toast.success('Login successful!');

      if (authData.role === 'SuperAdmin' || authData.role === 'Admin') navigate('/admin/dashboard');
      else if (authData.role === 'Doctor') navigate('/doctor/dashboard');
      else if (authData.role === 'Receptionist') navigate('/reception/dashboard');
      else if (authData.role === 'Patient') navigate('/patient/dashboard');
      
    } catch (err) {
      toast.error(err.data?.message || 'Invalid email or password');
    }
  };

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-8 rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Sign in to your account</h2>
          <p className="mt-2 text-sm text-muted-foreground">Enter your credentials to access the dashboard</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground">Email address</label>
              <input
                name="email"
                type="email"
                required
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="doctor@clinic.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground">Password</label>
              <div className="relative mt-1">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary pr-10"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        
        <div className="mt-6 border-t pt-4">
          <p className="text-sm font-semibold text-center mb-1">Test Accounts</p>
          <p className="text-xs text-muted-foreground text-center mb-3">
            Click to load seed credentials (Password: Password123!)
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-xs mb-4">
            <button type="button" onClick={() => setFormData({email: 'superadmin@clinic.com', password: 'Password123!'})} className="bg-muted px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors">SuperAdmin</button>
            <button type="button" onClick={() => setFormData({email: 'admin@clinic.com', password: 'Password123!'})} className="bg-muted px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors">Admin</button>
            <button type="button" onClick={() => setFormData({email: 'doctor@clinic.com', password: 'Password123!'})} className="bg-muted px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors">Doctor</button>
            <button type="button" onClick={() => setFormData({email: 'receptionist@clinic.com', password: 'Password123!'})} className="bg-muted px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors">Receptionist</button>
            <button type="button" onClick={() => setFormData({email: 'patient@clinic.com', password: 'Password123!'})} className="bg-muted px-2 py-1 rounded hover:bg-primary hover:text-primary-foreground transition-colors">Seed Patient</button>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3 text-xs text-blue-800 dark:text-blue-300">
            <p className="font-semibold mb-1">Testing Patient Dashboard?</p>
            <p>If you just registered a new patient via the Receptionist portal, log in using their specific email and the default password: <strong>default123</strong> to see their live data.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
