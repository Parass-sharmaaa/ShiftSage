import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Department } from "@/types";
import { Loader2 } from "lucide-react"
import { logger } from '@/utils/logger';;

export function AddDepartmentDialog({
  open,
  onOpenChange,
  onAddDepartment,
  companyId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddDepartment: (department: Omit<Department, "id">) => Promise<boolean>;
  companyId: string | null;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Department name is required");
      return;
    }

    if (!companyId) {
      setError("Company ID is required");
      return;
    }

    try {
      setIsSubmitting(true);
      
      const newDepartment = {
        name,
        description: description || null,
        company_id: companyId,
      };

      const success = await onAddDepartment(newDepartment);
      
      if (success) {
        // Reset form on success
        setName("");
        setDescription("");
        onOpenChange(false);
      }
    } catch (err: unknown) {
      logger.error("Error adding department:", err);
      setError(typeof err === 'object' && err && 'message' in err ? (err as { message: string }).message : "Failed to add department");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Department</DialogTitle>
          <DialogDescription>
            Create a new department to organize employees.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Department Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Engineering"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the department"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Department"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
