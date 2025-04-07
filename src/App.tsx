
import { useEffect, useState } from 'react';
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
import { AuthProvider } from './contexts/auth';

function App() {
  const [dbInitialized, setDbInitialized] = useState(false);

  // Initialize company data and enable real-time updates on app start
  // but don't block rendering or authentication
  useEffect(() => {
    const initDatabase = async () => {
      try {
        console.log("Initializing database...");
        await ensureMetaSageCompany();
        await enableRealTimeUpdates();
        console.log("Database initialization complete");
      } catch (error) {
        console.error("Database initialization error:", error);
      } finally {
        setDbInitialized(true);
      }
    };
    
    initDatabase();
  }, []);

  return (
    <AuthProvider>
      <Toaster />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Index />} />
          <Route path="dashboard" element={
            <AuthGuard>
              <Dashboard />
            </AuthGuard>
          } />
          <Route path="analytics" element={
            <AuthGuard>
              <Analytics />
            </AuthGuard>
          } />
          <Route path="department-analytics" element={
            <AuthGuard>
              <DepartmentAnalytics />
            </AuthGuard>
          } />
          <Route path="department" element={
            <AuthGuard>
              <DepartmentAnalytics />
            </AuthGuard>
          } />
          <Route path="overtime" element={
            <AuthGuard>
              <Overtime />
            </AuthGuard>
          } />
          <Route path="my-requests" element={
            <AuthGuard>
              <MyRequests />
            </AuthGuard>
          } />
          <Route path="pending-requests" element={
            <AuthGuard>
              <PendingRequests />
            </AuthGuard>
          } />
          <Route path="overtime-requests" element={
            <AuthGuard>
              <OvertimeRequests />
            </AuthGuard>
          } />
          <Route path="submit-request" element={
            <AuthGuard>
              <SubmitRequest />
            </AuthGuard>
          } />
          <Route path="request-details/:id" element={
            <AuthGuard>
              <RequestDetails />
            </AuthGuard>
          } />
          <Route path="approve-request/:id" element={
            <AuthGuard>
              <ApproveRequest />
            </AuthGuard>
          } />
          <Route path="reject-request/:id" element={
            <AuthGuard>
              <RejectRequest />
            </AuthGuard>
          } />
          <Route path="settings" element={
            <AuthGuard>
              <Settings />
            </AuthGuard>
          } />
          <Route path="schedule" element={
            <AuthGuard>
              <MySchedule />
            </AuthGuard>
          } />
          <Route path="companies" element={
            <AuthGuard>
              <Companies />
            </AuthGuard>
          } />
          <Route path="configure-users" element={
            <AuthGuard>
              <ConfigureUsers />
            </AuthGuard>
          } />
          <Route path="user-management" element={
            <AuthGuard>
              <UserManagement />
            </AuthGuard>
          } />
          <Route path="employee-management" element={
            <AuthGuard>
              <EmployeeManagement />
            </AuthGuard>
          } />
          <Route path="overtime-management" element={
            <AuthGuard>
              <OvertimeManagement />
            </AuthGuard>
          } />
          <Route path="impersonate-users" element={
            <AuthGuard>
              <ImpersonateUsers />
            </AuthGuard>
          } />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
