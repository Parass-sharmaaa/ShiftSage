
import { Suspense, lazy, useEffect } from "react";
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
import { trackRender } from "@/utils/performance";

// Lazy load pages for code splitting
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Login = lazy(() => import("@/pages/Login"));
const MyRequests = lazy(() => import("@/pages/MyRequests"));
const RequestDetails = lazy(() => import("@/pages/RequestDetails"));
const PendingRequests = lazy(() => import("@/pages/PendingRequests"));
const ApproveRequest = lazy(() => import("@/pages/ApproveRequest"));
const RejectRequest = lazy(() => import("@/pages/RejectRequest"));
const MySchedule = lazy(() => import("@/pages/MySchedule"));
const DepartmentAnalytics = lazy(() => import("@/pages/DepartmentAnalytics"));
const Analytics = lazy(() => import("@/pages/Analytics"));
const EmployeeManagement = lazy(() => import("@/pages/EmployeeManagement"));
const UserManagement = lazy(() => import("@/pages/UserManagement"));
const Settings = lazy(() => import("@/pages/Settings"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const OvertimeManagement = lazy(() => import("@/pages/OvertimeManagement"));

// Loading fallback
const LoadingFallback = () => (
  <div className="flex h-screen w-screen items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 60000, // 1 minute
      gcTime: 300000, // 5 minutes (previously cacheTime)
    },
  },
});

// Add global error handler for unhandled promises
window.addEventListener('unhandledrejection', function(event) {
  try {
    console.error('Unhandled promise rejection:', event.reason);
    // Don't show too many toasts for the same error
    if (!event.reason?.message?.includes('already shown')) {
      toast.error('An operation failed to complete');
    }
  } catch (error) {
    console.error('Error in unhandledrejection handler:', error);
  }
});

// Add global error handler
window.addEventListener('error', function(event) {
  try {
    console.error('Global error:', event.error);
    toast.error('An unexpected error occurred');
  } catch (error) {
    console.error('Error in error event handler:', error);
  }
});

// Import toast at the top level for global error handling
import { toast } from "sonner";

const App = () => {
  // Track initial render performance
  useEffect(() => {
    try {
      const endTracking = trackRender("App");
      
      // Log initial render
      console.log("App initialized");
      
      return () => {
        try {
          endTracking();
        } catch (error) {
          console.error("Error ending performance tracking:", error);
        }
      };
    } catch (error) {
      console.error("Error in App initialization:", error);
    }
  }, []);

  return (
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
                      <Suspense fallback={<LoadingFallback />}>
                        <Login />
                      </Suspense>
                    </AuthGuard>
                  } />
                  
                  <Route element={
                    <AuthGuard>
                      <AppLayout />
                    </AuthGuard>
                  }>
                    <Route path="/" element={
                      <Suspense fallback={<LoadingFallback />}>
                        <Dashboard />
                      </Suspense>
                    } />
                    
                    {/* Department Head routes */}
                    <Route path="/schedule" element={
                      <AuthGuard allowedRoles={['department_head', 'plant_manager', 'hr', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <MySchedule />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/request/:requestId" element={
                      <Suspense fallback={<LoadingFallback />}>
                        <RequestDetails />
                      </Suspense>
                    } />
                    
                    {/* Overtime Management */}
                    <Route path="/overtime" element={
                      <AuthGuard allowedRoles={['department_head', 'plant_manager', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <OvertimeManagement />
                        </Suspense>
                      </AuthGuard>
                    } />
                    
                    {/* Plant Manager and Super Admin routes */}
                    <Route path="/pending-requests" element={
                      <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <PendingRequests />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/approve/:requestId" element={
                      <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <ApproveRequest />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/reject/:requestId" element={
                      <AuthGuard allowedRoles={['plant_manager', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <RejectRequest />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/department" element={
                      <AuthGuard allowedRoles={['department_head', 'plant_manager', 'hr', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <DepartmentAnalytics />
                        </Suspense>
                      </AuthGuard>
                    } />
                    
                    {/* HR and Super Admin routes */}
                    <Route path="/analytics" element={
                      <AuthGuard allowedRoles={['hr', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <Analytics />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/employees" element={
                      <AuthGuard allowedRoles={['hr', 'super_admin']}>
                        <ErrorBoundary>
                          <Suspense fallback={<LoadingFallback />}>
                            <EmployeeManagement />
                          </Suspense>
                        </ErrorBoundary>
                      </AuthGuard>
                    } />
                    <Route path="/users" element={
                      <AuthGuard allowedRoles={['hr', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <UserManagement />
                        </Suspense>
                      </AuthGuard>
                    } />
                    <Route path="/settings" element={
                      <AuthGuard allowedRoles={['hr', 'super_admin']}>
                        <Suspense fallback={<LoadingFallback />}>
                          <Settings />
                        </Suspense>
                      </AuthGuard>
                    } />
                  </Route>
                  
                  <Route path="*" element={
                    <Suspense fallback={<LoadingFallback />}>
                      <NotFound />
                    </Suspense>
                  } />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </OvertimeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
