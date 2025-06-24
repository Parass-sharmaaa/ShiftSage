import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Home, ArrowLeft, RefreshCw } from 'lucide-react';
import logger from '@/lib/logger';

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    // Log the 404 for monitoring
    try {
      // Sanitize data before logging
      const sanitizedPath = location.pathname.replace(/[<>"']/g, '').substring(0, 100).replace(/&/g, '&amp;');
      const sanitizedSearch = location.search.replace(/[<>"']/g, '').substring(0, 100).replace(/&/g, '&amp;');
      const sanitizedReferrer = document.referrer.replace(/[<>"']/g, '').substring(0, 100).replace(/&/g, '&amp;');
      
      logger.error('404 Page Not Found', { 
        path: sanitizedPath, 
        search: sanitizedSearch,
        referrer: sanitizedReferrer 
      });
    } catch (error) {
      console.error('Failed to log 404 error:', error);
    }
  }, [location]);

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl">Page Not Found</CardTitle>
          <CardDescription>
            The page you're looking for doesn't exist or may have been moved.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>What happened?</AlertTitle>
            <AlertDescription>
              You tried to access <code className="px-1 py-0.5 bg-gray-100 rounded text-sm">{location.pathname}</code> 
              {' '}but this route doesn't exist in ShiftSage.
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">Here's what you can do:</p>
            <div className="flex flex-col space-y-2">
              <Button onClick={handleGoHome} className="w-full">
                <Home className="w-4 h-4 mr-2" />
                Go to Dashboard
              </Button>
              
              <Button onClick={handleGoBack} variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
              
              <Button onClick={handleRefresh} variant="outline" className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Page
              </Button>
            </div>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-gray-500 text-center">
              If you believe this is an error, please contact your system administrator.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound; 