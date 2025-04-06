
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import SubmitRequest from './pages/SubmitRequest'
import PendingRequests from './pages/PendingRequests'
import DepartmentAnalytics from './pages/DepartmentAnalytics'
import Settings from './pages/Settings'
import MyRequests from './pages/MyRequests'
import RequestDetails from './pages/RequestDetails'
import ApproveRequest from './pages/ApproveRequest'
import RejectRequest from './pages/RejectRequest'
import UserManagement from './pages/UserManagement'
import Analytics from './pages/Analytics'
import EmployeeManagement from './pages/EmployeeManagement'
import Login from './pages/Login'
import MySchedule from './pages/MySchedule'
import NotFound from './pages/NotFound'
import AuthGuard from './components/auth/AuthGuard'
import Companies from './pages/Companies'
import ConfigureUsers from './pages/ConfigureUsers'
import ImpersonateUsers from './pages/ImpersonateUsers'
import OvertimeManagement from './pages/OvertimeManagement'
import { Toaster as SonnerToaster } from 'sonner'
import { Toaster } from '@/components/ui/toaster'

const App = () => {
  const { isAuthenticated } = useAuth()
  
  return (
    <>
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" replace /> : <Login />
        } />
        
        <Route 
          path="/"
          element={
            <AuthGuard>
              <AppLayout />
            </AuthGuard>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="submit-request" element={<SubmitRequest />} />
          <Route path="pending-requests" element={<PendingRequests />} />
          <Route path="department" element={<DepartmentAnalytics />} />
          <Route path="settings" element={<Settings />} />
          <Route path="my-requests" element={<MyRequests />} />
          <Route path="request/:id" element={<RequestDetails />} />
          <Route path="approve/:id" element={<ApproveRequest />} />
          <Route path="reject/:id" element={<RejectRequest />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="employees" element={<EmployeeManagement />} />
          <Route path="schedule" element={<MySchedule />} />
          <Route path="overtime" element={<OvertimeManagement />} />
          
          {/* App Owner Routes */}
          <Route path="companies" element={<Companies />} />
          <Route path="configure" element={<ConfigureUsers />} />
          <Route path="impersonate" element={<ImpersonateUsers />} />
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
      
      {/* Add both toast providers */}
      <SonnerToaster />
      <Toaster />
    </>
  )
}

export default App
