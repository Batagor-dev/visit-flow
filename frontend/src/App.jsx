import { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './components';
import AppRoutes from './routes/AppRoutes';

/**
 * Root aplikasi: mengatur tema Skeleton global, ToastProvider, dan BrowserRouter.
 */
function App() {
  return (
    <SkeletonTheme baseColor="#f5f5f5" highlightColor="#e5e5e5" borderRadius={12}>
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </SkeletonTheme>
  );
}

export default App;
