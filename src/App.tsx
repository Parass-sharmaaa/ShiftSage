
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster as SonnerToaster } from 'sonner';
import AuthGuard from './components/auth/AuthGuard';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Companies from './pages/Companies';
import Index from './pages/Index';
import ErrorBoundary from './components/common/ErrorBoundary';
import { Toaster } from "./components/ui/toaster";
import "./App.css";

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route element={<AuthGuard><Outlet /></AuthGuard>}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/companies" element={<Companies />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        
        {/* Add both toast providers */}
        <SonnerToaster position="top-right" closeButton richColors />
        <Toaster /> {/* shadcn/ui Toaster */}
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
