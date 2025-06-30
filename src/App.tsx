import { Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import logger from "./lib/logger";

// Layout components
import AppLayout from "./components/layouts/AppLayout";

// Page components
import Dashboard from "./pages/Dashboard";
import EmployeeManagement from "./pages/EmployeeManagement";
import OvertimeRequests from "./pages/OvertimeRequests";
import MyRequests from "./pages/MyRequests"; 
import Audit from "./pages/Audit";
import Settings from "./pages/Settings";
import Companies from "./pages/Companies";
import ImpersonateUsers from "./pages/ImpersonateUsers";
import RequestDetails from "./pages/RequestDetails"; 
import Overtime from "./pages/Overtime";
import PendingRequests from "./pages/PendingRequests"; 
import ApproveRequest from "./pages/ApproveRequest";
import RejectRequest from "./pages/RejectRequest";
import MySchedule from "./pages/MySchedule";
import Index from "./pages/Index";
// Department import removed
import UserManagement from "./pages/UserManagement";
import DashboardReports from "./components/dashboard/sections/DashboardReports";

// Auth components
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
// Register import removed as registration functionality is disabled
import { AuthProvider } from "./contexts/auth"; 
import { AuthGuard } from "./components/auth/AuthGuard";

// Error components
import NotFound from "./components/common/NotFound";

// Overtime context
import { OvertimeProvider } from "./contexts/overtime";

// Employees context
import { EmployeesProvider } from "./contexts/employees";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 30 * 60 * 1000, // 30 minutes (garbage collection time)
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});

// Only log in non-test environment
const shouldLog = process.env.NODE_ENV !== 'test';

function App() {
  if (shouldLog) {
    logger.info("App component mounted");
  }
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <EmployeesProvider>
          <OvertimeProvider>
            <Toaster position="bottom-right" richColors />
            <Routes>
              {/* Public routes - no auth required */}
              <Route path="/login" element={
                <AuthGuard requireAuth={false}>
                  <Login />
                </AuthGuard>
              } />
              <Route path="/forgot-password" element={
                <AuthGuard requireAuth={false}>
                  <ForgotPassword />
                </AuthGuard>
              } />
              <Route path="/reset-password" element={
                <AuthGuard requireAuth={false}>
                  <ResetPassword />
                </AuthGuard>
              } />
              {/* Register route removed as registration functionality is disabled */}
              
              {/* Protected routes - require authentication */}
              <Route 
                path="/" 
                element={
                  <AuthGuard>
                    <AppLayout />
                  </AuthGuard>
                }
              >
                <Route index element={<Index />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="request/:requestId" element={<RequestDetails />} />
                <Route path="approve/:requestId" element={<ApproveRequest />} />
                <Route path="reject/:requestId" element={<RejectRequest />} />
                <Route path="overtime" element={
                  <AuthGuard allowedRoles={['plant_manager', 'department_head', 'super_admin']}>
                    <Overtime />
                  </AuthGuard>
                } />
                <Route path="my-requests" element={
                  <AuthGuard allowedRoles={['employee', 'department_head', 'plant_manager', 'hr']}>
                    <MyRequests />
                  </AuthGuard>
                } />
                <Route path="pending-requests" element={<PendingRequests />} />
                <Route path="schedule" element={<MySchedule />} />
                
                {/* Routes requiring specific roles */}
                <Route path="employees" element={
                  <AuthGuard allowedRoles={['hr', 'super_admin', 'app_owner']}>
                    <EmployeeManagement />
                  </AuthGuard>
                } />
                <Route path="overtime-requests" element={<OvertimeRequests />} />
                <Route path="audit" element={<Audit />} />
                <Route path="settings" element={<Settings />} />
                
                {/* App owner specific routes */}
                <Route path="companies" element={
                  <AuthGuard allowedRoles={['app_owner']}>
                    <Companies />
                  </AuthGuard>
                } />
                <Route path="impersonate" element={
                  <AuthGuard allowedRoles={['app_owner']}>
                    <ImpersonateUsers />
                  </AuthGuard>
                } />
                <Route path="users" element={
                  <AuthGuard allowedRoles={['hr', 'super_admin']}>
                    <UserManagement />
                  </AuthGuard>
                } />
                <Route path="reports" element={
                  <AuthGuard allowedRoles={['hr', 'super_admin']}>
                    <DashboardReports />
                  </AuthGuard>
                } />
              </Route>
              
              {/* Catch-all route for 404 handling */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </OvertimeProvider>
        </EmployeesProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
