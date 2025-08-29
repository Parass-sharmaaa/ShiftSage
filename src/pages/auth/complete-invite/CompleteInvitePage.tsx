import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

/**
 * Complete Invite Page for invited superintendents
 * 
 * FLOW:
 * 1. Exchange the code from the magic link for a session
 * 2. Prompt user to set a new password
 * 3. After success → call ensure-profile → route to dashboard
 */
export default function CompleteInvitePage() {
  const navigate = useNavigate();
  const [isExchanging, setIsExchanging] = useState(true);
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const run = async () => {
      try {
        console.log('🔍 [CompleteInvitePage] Starting invite completion process...');
        
        // 1) Exchange the code from the magic link (present in current URL)
        const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
        
        if (error) {
          console.error('❌ [CompleteInvitePage] Code exchange failed:', error);
          throw error;
        }

        console.log('✅ [CompleteInvitePage] Code exchanged successfully, session established');
        
        // 2) Session is now set; render password form
        setIsExchanging(false);
        
      } catch (e: any) {
        console.error('❌ [CompleteInvitePage] Error during code exchange:', e);
        setError(e.message || "Failed to complete invite");
        setIsExchanging(false);
      }
    };
    
    run();
  }, []);

  const onSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate passwords
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsSettingPassword(true);
    setError(null);
    
    try {
      console.log('🔍 [CompleteInvitePage] Setting password for invited user...');
      
      // 3) Set password on the logged-in invited user
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        console.error('❌ [CompleteInvitePage] Password update failed:', error);
        throw error;
      }

      console.log('✅ [CompleteInvitePage] Password set successfully');

      // 4) Ensure profile exists (with the current user's token)
      console.log('🔍 [CompleteInvitePage] Calling ensure-profile...');
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        try {
          // Get the Supabase function URL from environment
          const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
          if (supabaseUrl) {
            const projectId = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
            if (projectId) {
              const functionUrl = `https://${projectId}.functions.supabase.co/ensure-profile`;
              
              const response = await fetch(functionUrl, {
                method: "POST",
                headers: { 
                  Authorization: `Bearer ${session.access_token}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({})
              });

              if (response.ok) {
                console.log('✅ [CompleteInvitePage] ensure-profile called successfully');
              } else {
                console.warn('⚠️ [CompleteInvitePage] ensure-profile call failed:', response.status);
              }
            }
          }
        } catch (profileError) {
          console.warn('⚠️ [CompleteInvitePage] ensure-profile error (non-blocking):', profileError);
        }
      }

      // 5) Show success and go to dashboard
      toast.success('Password created successfully! Welcome to ShiftSage.', { duration: 5000 });
      navigate("/dashboard");
      
    } catch (e: any) {
      console.error('❌ [CompleteInvitePage] Error setting password:', e);
      setError(e.message || "Failed to set password");
    } finally {
      setIsSettingPassword(false);
    }
  };

  if (isExchanging) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              <span className="text-lg">Completing your invitation...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !isExchanging) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Invitation Error
            </CardTitle>
            <CardDescription>
              There was a problem completing your invitation
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md p-4 mb-4">
              <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
            </div>
            <Button 
              onClick={() => window.location.href = "/"} 
              className="w-full"
              variant="outline"
            >
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/20">
            <CheckCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-2xl">Complete Your Invitation</CardTitle>
          <CardDescription>
            Welcome to ShiftSage! Please create a password to complete your account setup.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6">
          <form className="space-y-4" onSubmit={onSetPassword}>
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
                required
                minLength={8}
              />
              <p className="text-xs text-muted-foreground">
                Password must be at least 8 characters long
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-11"
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 bg-blue-600 hover:bg-blue-700"
              disabled={isSettingPassword}
            >
              {isSettingPassword ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Create Password & Continue'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
