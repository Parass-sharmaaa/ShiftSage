import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/auth';
import { supabase } from '@/integrations/supabase/client';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const { user, logout } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      toast.error('User not authenticated');
      return;
    }

    // Validation
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      // Validate inputs before sending to Edge Function
      if (!newPassword) {
        throw new Error('Missing new password');
      }
      
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }
      
      // Call Edge Function using supabase.functions.invoke (same pattern as admin-password-reset)
      const { data, error } = await supabase.functions.invoke('self-service-password-change', {
        body: {
          newPassword
        }
      });
      
      if (error) {
        console.error('Self-service password change error:', error);
        
        // Handle specific error cases with better user feedback
        if (error.message.includes('User profile not found')) {
          toast.error('User profile not found. Please contact support.');
        } else if (error.message.includes('Password must be at least 8 characters long')) {
          toast.error('Password must be at least 8 characters long.');
        } else if (error.message.includes('Invalid or expired token')) {
          toast.error('Your session has expired. Please log in again.');
        } else if (error.message.includes('Server configuration error')) {
          toast.error('Server configuration issue. Please contact support.');
        } else {
          toast.error(`Failed to change password: ${error.message}`);
        }
        throw error;
      }

      if (data?.error) {
        toast.error(`Failed to change password: ${data.error}`);
        throw new Error(data.error);
      }
      
      if (data?.success) {
        toast.success('Password changed successfully! You will be logged out for security.');
      } else {
        toast.success('Password change completed! You will be logged out for security.');
      }
      
      handleClose();
      
      // Auto-logout for security after password change
      setTimeout(async () => {
        await logout();
        // The auth context will handle redirecting to login page and show logout success message
      }, 2000); // 2 second delay to show the success message

    } catch (error) {
      console.error('Password change error:', error);
      // Error toast already shown in specific error handling above
      // Only show generic message if we haven't already shown a specific one
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (!errorMessage.includes('User profile not found') && 
          !errorMessage.includes('Password must be at least 8 characters long') &&
          !errorMessage.includes('Invalid or expired token') &&
          !errorMessage.includes('Server configuration error') &&
          !errorMessage.includes('Failed to change password')) {
        toast.error('An unexpected error occurred while changing the password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Change Password
          </DialogTitle>
          <DialogDescription>
            Choose a new password for your account
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Enter your new password"
                className="pr-10"
                minLength={8}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Password must be at least 8 characters long
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <div className="relative">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm your new password"
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
