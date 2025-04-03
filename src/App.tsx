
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
import OvertimeManagement from "@/pages/OvertimeManagement";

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
                  
                  {/* Department Head routes */}
                  <Route path="/submit-request" element={
                    <AuthGuard allowedRoles={['department_head', 'super_admin']}>
                      <SubmitRequest />
                    </AuthGuard>
                  } />
                  <Route path="/schedule" element={
                    <AuthGuard allowedRoles={['department_head', 'plant_manager', 'hr', 'super_admin']}>
                      <MySchedule />
                    </AuthGuard>
                  } />
                  <Route path="/request/:requestId" element={<RequestDetails />} />
                  
                  {/* Overtime Management */}
                  <Route path="/overtime" element={
                    <AuthGuard allowedRoles={['department_head', 'plant_manager', 'super_admin']}>
                      <OvertimeManagement />
                    </AuthGuard>
                  } />
                  
                  {/* Plant Manager and Super Admin routes */}
                  <Route path="/pending-requests" element={
                    <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                      <PendingRequests />
                    </AuthGuard>
                  } />
                  <Route path="/approve/:requestId" element={
                    <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                      <ApproveRequest />
                    </AuthGuard>
                  } />
                  <Route path="/reject/:requestId" element={
                    <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                      <RejectRequest />
                    </AuthGuard>
                  } />
                  <Route path="/department" element={
                    <AuthGuard allowedRoles={['department_head', 'plant_manager', 'hr', 'super_admin']}>
                      <DepartmentAnalytics />
                    </AuthGuard>
                  } />
                  
                  {/* HR and Super Admin routes */}
                  <Route path="/analytics" element={
                    <AuthGuard allowedRoles={['hr', 'super_admin']}>
                      <Analytics />
                    </AuthGuard>
                  } />
                  <Route path="/employees" element={
                    <AuthGuard allowedRoles={['hr', 'super_admin']}>
                      <ErrorBoundary>
                        <EmployeeManagement />
                      </ErrorBoundary>
                    </AuthGuard>
                  } />
                  <Route path="/users" element={
                    <AuthGuard allowedRoles={['hr', 'super_admin']}>
                      <UserManagement />
                    </AuthGuard>
                  } />
                  <Route path="/settings" element={
                    <AuthGuard allowedRoles={['hr', 'super_admin']}>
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
