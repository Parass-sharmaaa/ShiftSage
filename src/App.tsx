
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { OvertimeProvider } from "@/contexts/OvertimeContext";
import AuthGuard from "@/components/auth/AuthGuard";
import AppLayout from "@/components/layout/AppLayout";
import ErrorBoundary from "@/components/common/ErrorBoundary";

// Pages
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import MyRequests from "@/pages/MyRequests";
import SubmitRequest from "@/pages/SubmitRequest";
import RequestDetails from "@/pages/RequestDetails";
import PendingRequests from "@/pages/PendingRequests";
import ApproveRequest from "@/pages/ApproveRequest";
import RejectRequest from "@/pages/RejectRequest";
import MySchedule from "@/pages/MySchedule";
import DepartmentAnalytics from "@/pages/DepartmentAnalytics";
import Analytics from "@/pages/Analytics";
import EmployeeManagement from "@/pages/EmployeeManagement";
import UserManagement from "@/pages/UserManagement";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Add global error handler for unhandled promises
window.addEventListener('unhandledrejection', function(event) {
  console.error('Unhandled promise rejection:', event.reason);
  // Don't show too many toasts for the same error
  if (!event.reason?.message?.includes('already shown')) {
    toast.error('An operation failed to complete');
  }
});

// Add global error handler
window.addEventListener('error', function(event) {
  console.error('Global error:', event.error);
});

// Import toast at the top level for global error handling
import { toast } from "sonner";

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <OvertimeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={
                  <AuthGuard requireAuth={false}>
                    <Login />
                  </AuthGuard>
                } />
                
                <Route element={
                  <AuthGuard>
                    <AppLayout />
                  </AuthGuard>
                }>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/my-requests" element={<MyRequests />} />
                  <Route path="/submit-request" element={<SubmitRequest />} />
                  <Route path="/request/:requestId" element={<RequestDetails />} />
                  <Route path="/schedule" element={<MySchedule />} />
                  
                  {/* Manager and above routes */}
                  <Route path="/pending-requests" element={
                    <AuthGuard allowedRoles={['manager', 'senior_management', 'administrator']}>
                      <PendingRequests />
                    </AuthGuard>
                  } />
                  <Route path="/approve/:requestId" element={
                    <AuthGuard allowedRoles={['manager', 'senior_management', 'administrator']}>
                      <ApproveRequest />
                    </AuthGuard>
                  } />
                  <Route path="/reject/:requestId" element={
                    <AuthGuard allowedRoles={['manager', 'senior_management', 'administrator']}>
                      <RejectRequest />
                    </AuthGuard>
                  } />
                  <Route path="/department" element={
                    <AuthGuard allowedRoles={['manager', 'senior_management', 'administrator']}>
                      <DepartmentAnalytics />
                    </AuthGuard>
                  } />
                  
                  {/* Senior Management and above routes */}
                  <Route path="/analytics" element={
                    <AuthGuard allowedRoles={['senior_management', 'administrator']}>
                      <Analytics />
                    </AuthGuard>
                  } />
                  
                  {/* Administrator routes */}
                  <Route path="/employees" element={
                    <AuthGuard allowedRoles={['administrator']}>
                      <ErrorBoundary>
                        <EmployeeManagement />
                      </ErrorBoundary>
                    </AuthGuard>
                  } />
                  <Route path="/users" element={
                    <AuthGuard allowedRoles={['administrator']}>
                      <UserManagement />
                    </AuthGuard>
                  } />
                  <Route path="/settings" element={
                    <AuthGuard allowedRoles={['administrator']}>
                      <Settings />
                    </AuthGuard>
                  } />
                </Route>
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </OvertimeProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
