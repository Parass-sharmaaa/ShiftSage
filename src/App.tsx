
import { useEffect } from 'react';
import { Toaster } from "@/components/ui/sonner";
import { Routes, Route } from 'react-router-dom';
import AppLayout from "@/components/layouts/AppLayout";
import AuthGuard from "@/components/auth/AuthGuard";
import Index from "@/pages/Index";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Dashboard from "@/pages/Dashboard";
import Overtime from "@/pages/Overtime";
import MyRequests from "@/pages/MyRequests";
import PendingRequests from "@/pages/PendingRequests";
import OvertimeRequests from "@/pages/OvertimeRequests";
import SubmitRequest from "@/pages/SubmitRequest";
import RequestDetails from "@/pages/RequestDetails";
import ApproveRequest from "@/pages/ApproveRequest";
import RejectRequest from "@/pages/RejectRequest";
import Settings from "@/pages/Settings";
import MySchedule from "@/pages/MySchedule";
import NotFound from "@/pages/NotFound";
import Analytics from "@/pages/Analytics";
import Companies from "@/pages/Companies";
import ConfigureUsers from "@/pages/ConfigureUsers";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import UserManagement from "@/pages/UserManagement";
import DepartmentAnalytics from "@/pages/DepartmentAnalytics";
import EmployeeManagement from "@/pages/EmployeeManagement";
import OvertimeManagement from "@/pages/OvertimeManagement";
import ImpersonateUsers from "@/pages/ImpersonateUsers";
import { ensureMetaSageCompany } from "./services/companySetup";
import { enableRealTimeUpdates } from "./services/databaseSetup";

function App() {
  // Initialize company data and enable real-time updates on app start
  useEffect(() => {
    ensureMetaSageCompany();
    enableRealTimeUpdates();
  }, []);

  return (
    <>
      <Toaster />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Index />} />
          <Route element={<AuthGuard>{/* Auth protected routes */}</AuthGuard>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="department-analytics" element={<DepartmentAnalytics />} />
            <Route path="overtime" element={<Overtime />} />
            <Route path="my-requests" element={<MyRequests />} />
            <Route path="pending-requests" element={<PendingRequests />} />
            <Route path="overtime-requests" element={<OvertimeRequests />} />
            <Route path="submit-request" element={<SubmitRequest />} />
            <Route path="request-details/:id" element={<RequestDetails />} />
            <Route path="approve-request/:id" element={<ApproveRequest />} />
            <Route path="reject-request/:id" element={<RejectRequest />} />
            <Route path="settings" element={<Settings />} />
            <Route path="schedule" element={<MySchedule />} />
            <Route path="companies" element={<Companies />} />
            <Route path="configure-users" element={<ConfigureUsers />} />
            <Route path="user-management" element={<UserManagement />} />
            <Route path="employee-management" element={<EmployeeManagement />} />
            <Route path="overtime-management" element={<OvertimeManagement />} />
            <Route path="impersonate-users" element={<ImpersonateUsers />} />
          </Route>
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
