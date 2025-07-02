import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, EyeOff, Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import logger from '@/lib/logger';
import ShiftSageLogo from '@/images/Shift-Sage.png';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const { login, isAuthenticated, isLoadingAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const from = location.state?.from?.pathname || "/";
  
  useEffect(() => {
    // Only redirect when authentication is confirmed and not still loading
    if (!isLoadingAuth && isAuthenticated) {
      logger.debug("User is authenticated, redirecting to:", { from });
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from, isLoadingAuth]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoginError(null);
    
    try {
      logger.debug("Attempting login with:", { email });
      const success = await login(email, password);
      
      if (!success) {
        // Only show error here if login failed, successful login toast will be shown by auth state change
        setLoginError("Login failed. Please check your credentials or contact the app owner.");
      }
    } catch (error) {
      logger.error("Login failed:", { 
        error: error instanceof Error ? error.message : String(error || "(no error details)"),
        email,
        timestamp: new Date().toISOString()
      });
      setLoginError("Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingAuth) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading authentication...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md px-4">
        <Card className="shadow-md border">
          <div className="text-center p-6">
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-full bg-background p-2 mb-4">
              <img 
                src={ShiftSageLogo} 
                alt="ShiftSage Logo" 
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Login</h1>
            <p className="text-muted-foreground mt-2">
              Access the platform to manage the placement process
            </p>
        </div>
        
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 px-6">
              {loginError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Login Error</AlertTitle>
                  <AlertDescription>{loginError}</AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-base font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-base font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-12"
                  />
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-medium"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : "Log In"}
              </Button>
              
              <div className="text-center space-y-2">
                {/* Temporarily disabled - Forgot password feature 
                <p className="text-muted-foreground text-sm">
                  <a 
                    href="/forgot-password" 
                    className="text-blue-600 hover:text-blue-800 font-medium underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </p>
                */}
                <p className="text-muted-foreground text-sm">
                  Contact your administrator if you need access
                </p>
              </div>
            </CardContent>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
