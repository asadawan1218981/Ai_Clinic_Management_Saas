import { Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { LogOut, Menu } from 'lucide-react';
import { logout } from '../../store/slices/authSlice';
import { useLogoutMutation } from '../../store/api/apiSlice';

const DashboardLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
    } catch (err) {
      console.error('Failed to logout from backend', err);
    }
    dispatch(logout());
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden w-64 overflow-y-auto border-r border-border bg-card md:block">
        <div className="flex h-16 items-center justify-center border-b border-border px-6">
          <h1 className="text-xl font-bold text-primary">Clinic SaaS</h1>
        </div>
        <nav className="p-4 space-y-2">
          {/* Navigation Links based on role will go here */}
          <div className="px-4 py-2 text-sm font-medium text-muted-foreground rounded-md bg-secondary/50">
            {user?.role} Portal
          </div>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6">
          <button className="text-muted-foreground hover:text-foreground md:hidden">
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex flex-1 justify-end items-center gap-4">
            <span className="text-sm font-medium text-foreground">
              {user?.email}
            </span>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-muted/20 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
