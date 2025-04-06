
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { Department } from "@/types";
import { toast } from "sonner";

interface Company {
  id: string;
  name: string;
}

interface AddDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (department: Omit<Department, 'id'>) => Promise<boolean>;
  companyId: string | null;
  isAppOwner: boolean;
  isSubmitting: boolean;
}

export function AddDepartmentDialog({
  open,
  onOpenChange,
  onAdd,
  companyId,
  isAppOwner,
  isSubmitting
}: AddDepartmentDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(companyId);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setName('');
      setDescription('');
      setSelectedCompanyId(companyId);
      
      // If user is app owner, fetch companies
      if (isAppOwner) {
        fetchCompanies();
      }
    }
  }, [open, companyId, isAppOwner]);
  
  const fetchCompanies = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('id, name')
        .order('name');
        
      if (error) throw error;
      
      setCompanies(data || []);
      
      if (data && data.length > 0 && !companyId) {
        setSelectedCompanyId(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast.error('Failed to load companies');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('Department name is required');
      return;
    }
    
    if (isAppOwner && !selectedCompanyId) {
      toast.error('Please select a company');
      return;
    }
    
    const finalCompanyId = selectedCompanyId || companyId;
    if (!finalCompanyId) {
      toast.error('No company selected or available');
      return;
    }
    
    try {
      const success = await onAdd({
        name: name.trim(),
        description: description.trim() || null,
        company_id: finalCompanyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      
      if (success) {
        toast.success('Department added successfully');
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error in department creation:', error);
      toast.error('Failed to create department');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Department</DialogTitle>
          <DialogDescription>
            Create a new department for your company
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {isAppOwner && (
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Select 
                value={selectedCompanyId || undefined} 
                onValueChange={(value) => setSelectedCompanyId(value)}
                disabled={isLoading || isSubmitting}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isLoading && <p className="text-sm text-muted-foreground">Loading companies...</p>}
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="name">Department Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter department name"
              disabled={isSubmitting}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter department description"
              rows={3}
              disabled={isSubmitting}
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim() || isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              'Add Department'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
