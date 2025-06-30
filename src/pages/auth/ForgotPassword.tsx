import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner"
import logger from '@/lib/logger';

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState("");
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setDebugInfo("");

    try {
      // Log debug information
      const currentOrigin = window.location.origin;
      const redirectUrl = `${currentOrigin}/reset-password`;
      
      logger.info('Password reset attempt:', {
        email,
        currentOrigin,
        redirectUrl,
        userAgent: navigator.userAgent
      });
      
      setDebugInfo(`Debug Info:
        - Email: ${email}
        - Origin: ${currentOrigin}
        - Redirect URL: ${redirectUrl}
        - Time: ${new Date().toISOString()}`);

      await resetPassword(email);
      setIsSubmitted(true);
    } catch (error) {
      logger.error("Password reset request failed:", error);
      
      // Enhanced error display
      const errorMessage = error instanceof Error ? error.message : String(error);
      setDebugInfo(prev => `${prev}
        - Error: ${errorMessage}
        - Error Type: ${typeof error}
        - Error Object: ${JSON.stringify(error, null, 2)}`);
      
      toast.error("Failed to send password reset link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600">ShiftSage</h1>
          <p className="text-slate-600 mt-2">Overtime Management System</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center mb-2">
              <Link to="/login" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Link>
              <CardTitle className="text-2xl">Forgot Password</CardTitle>
            </div>
            <CardDescription>
              {isSubmitted
                ? "Check your email for a password reset link"
                : "Enter your email to receive a password reset link"}
            </CardDescription>
          </CardHeader>

          {isSubmitted ? (
            <CardContent>
              <div className="bg-green-50 text-green-700 p-4 rounded-md">
                <p>
                  A password reset link has been sent to <strong>{email}</strong>. 
                  Please check your inbox and follow the instructions to reset your password.
                </p>
              </div>
            </CardContent>
          ) : (
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>
                
                {/* Debug Information */}
                <details className="text-xs text-muted-foreground border rounded p-2">
                  <summary className="cursor-pointer hover:text-foreground">Debug Information (Click to expand)</summary>
                  <div className="mt-2 space-y-1">
                    <p><strong>Current Origin:</strong> {window.location.origin}</p>
                    <p><strong>Redirect URL:</strong> {window.location.origin}/reset-password</p>
                    <p><strong>Environment:</strong> {window.location.origin.includes('localhost') ? 'Development' : 'Production'}</p>
                    <p><strong>User Agent:</strong> {navigator.userAgent.substring(0, 50)}...</p>
                  </div>
                </details>
              </CardContent>
              <CardFooter className="flex-col space-y-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </Button>
                <div className="text-sm text-center text-muted-foreground">
                  Remember your password?{" "}
                  <Link to="/login" className="text-blue-600 hover:text-blue-800 font-medium">
                    Log in
                  </Link>
                </div>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
