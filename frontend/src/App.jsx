import AppRouter from './routes/AppRouter';
import { Toaster } from 'sonner';

function App() {
  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      <AppRouter />
    </>
  );
}

export default App;
