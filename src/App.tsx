import { Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";

// Layout components
import AppLayout from "./components/layouts/AppLayout";

// Page components
import Dashboard from "./pages/Dashboard";
import EmployeeManagement from "./pages/EmployeeManagement";
import OvertimeRequests from "./pages/OvertimeRequests";
import MyRequests from "./pages/MyRequests"; 
import Analytics from "./pages/Analytics";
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
import SubmitRequest from "./pages/SubmitRequest";
import Department from "./pages/Department";
import UserManagement from "./pages/UserManagement";
import DashboardReports from "./components/dashboard/sections/DashboardReports";

// Auth components
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import { AuthProvider } from "./contexts/auth"; 
import { AuthGuard } from "./components/auth/AuthGuard";

// Overtime context
import { OvertimeProvider } from "./contexts/overtime";

function App() {
  return (
    <AuthProvider>
      <OvertimeProvider>
        <Toaster position="bottom-right" richColors />
        <Routes>
          {/* Public routes - no auth required */}
          <Route path="/login" element={
            <AuthGuard requireAuth={false}>
              <Login />
            </AuthGuard>
          } />
          <Route path="/register" element={
            <AuthGuard requireAuth={false}>
              <Register />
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
            <Route path="submit-request" element={
              <AuthGuard allowedRoles={['employee', 'department_head', 'plant_manager', 'hr']}>
                <SubmitRequest />
              </AuthGuard>
            } />
            <Route path="my-requests" element={
              <AuthGuard allowedRoles={['employee', 'department_head', 'plant_manager', 'hr']}>
                <MyRequests />
              </AuthGuard>
            } />
            <Route path="pending-requests" element={<PendingRequests />} />
            <Route path="schedule" element={<MySchedule />} />
            <Route path="department" element={<Department />} />
            
            {/* Routes requiring specific roles */}
            <Route path="employees" element={
              <AuthGuard allowedRoles={['hr', 'super_admin', 'app_owner']}>
                <EmployeeManagement />
              </AuthGuard>
            } />
            <Route path="overtime-requests" element={<OvertimeRequests />} />
            <Route path="analytics" element={<Analytics />} />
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
        </Routes>
      </OvertimeProvider>
    </AuthProvider>
  );
}

export default App;
