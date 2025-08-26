import React, { memo } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
  error?: string | null;
  confirmText?: string;
  cancelText?: string;
  details?: Record<string, string | number | null>;
}

// Helper function to sanitize strings and prevent XSS
const sanitizeString = (value: string | number | null): string => {
  if (value === null || value === undefined) return "-";
  
  // Convert to string if it's a number
  const stringValue = typeof value === 'number' ? String(value) : value;
  
  // Replace potentially dangerous characters with HTML entities
  return typeof stringValue === 'string' 
    ? stringValue.replace(/[<>&"']/g, (char) => {
        switch (char) {
          case '<': return '&lt;';
          case '>': return '&gt;';
          case '&': return '&amp;';
          case '"': return '&quot;';
          case '\'': return '&#39;';
          default: return char;
        }
      })
    : "-";
};

function ConfirmationDialogComponent({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  onCancel,
  isSubmitting = false,
  error = null,
  confirmText = "Confirm",
  cancelText = "Cancel",
  details = {}
}: ConfirmationDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-sm bg-background dark:bg-zinc-900 border border-border dark:border-zinc-700 text-foreground dark:text-zinc-100">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-foreground dark:text-zinc-100">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground dark:text-zinc-300">
            {description}
          </AlertDialogDescription>
          
          {Object.keys(details).length > 0 && (
            <div className="mt-4 space-y-2 text-sm text-muted-foreground dark:text-zinc-300">
              {Object.entries(details).map(([key, value]) => {
                // Sanitize both key and value to prevent XSS
                const sanitizedKey = sanitizeString(key);
                const sanitizedValue = sanitizeString(value);
                
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className="font-medium">{sanitizedKey}:</span> {sanitizedValue}
                  </div>
                );
              })}
              {error && (
                <div className="text-red-600 text-sm mt-2">{sanitizeString(error)}</div>
              )}
            </div>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button 
              variant="secondary" 
              type="button" 
              disabled={isSubmitting}
              onClick={onCancel}
            >
              {cancelText}
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button 
              variant="secondary" 
              type="button" 
              onClick={onConfirm} 
              autoFocus 
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : confirmText}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Use memo with custom comparison to prevent unnecessary re-renders
export const ConfirmationDialog = memo(ConfirmationDialogComponent, (prevProps, nextProps) => {
  // Only re-render if these props change
  return (
    prevProps.open === nextProps.open &&
    prevProps.isSubmitting === nextProps.isSubmitting &&
    prevProps.error === nextProps.error &&
    prevProps.title === nextProps.title &&
    prevProps.description === nextProps.description
  );
}); 