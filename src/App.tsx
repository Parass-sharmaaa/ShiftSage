
import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";

// Layout components
import AppLayout from "./components/layouts/AppLayout";

// Page components
import Dashboard from "./pages/Dashboard";
import EmployeeManagement from "./pages/EmployeeManagement";
import OvertimeRequests from "./pages/OvertimeRequests";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Companies from "./pages/Companies";

// Auth components
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import { AuthProvider } from "./contexts/AuthContext";

// Initialize data
import { initializeDefaultData } from "./utils/initializeData";

function App() {
  // Initialize default data on app start
  useEffect(() => {
    initializeDefaultData();
  }, []);
  
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Protected routes */}
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<EmployeeManagement />} />
          <Route path="overtime-requests" element={<OvertimeRequests />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="companies" element={<Companies />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
