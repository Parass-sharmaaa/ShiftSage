
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { OvertimeProvider } from "@/contexts/OvertimeContext";
import AuthGuard from "@/components/auth/AuthGuard";
import AppLayout from "@/components/layout/AppLayout";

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
import UserManagement from "@/pages/UserManagement";
import EmployeeManagement from "@/pages/EmployeeManagement";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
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
                <Route path="/users" element={
                  <AuthGuard allowedRoles={['administrator']}>
                    <UserManagement />
                  </AuthGuard>
                } />
                <Route path="/employees" element={
                  <AuthGuard allowedRoles={['administrator']}>
                    <EmployeeManagement />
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
);

export default App;
