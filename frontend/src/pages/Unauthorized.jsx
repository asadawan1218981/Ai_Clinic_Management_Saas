import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-center">
      <h1 className="text-6xl font-bold text-destructive">403</h1>
      <h2 className="mt-4 text-2xl font-semibold text-foreground">Access Denied</h2>
      <p className="mt-2 text-muted-foreground">You do not have permission to view this page.</p>
      <button 
        onClick={() => navigate(-1)}
        className="mt-6 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Go Back
      </button>
    </div>
  );
};

export default Unauthorized;
