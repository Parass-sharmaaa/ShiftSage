
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types";
import { CompanyForm, CompanyFormData } from "./CompanyForm";

interface EditCompanyDialogProps {
  company: Company | null;
  isOpen: boolean;
  onClose: () => void;
  onCompanyUpdated: (company: Company) => void;
}

export const EditCompanyDialog = ({
  company,
  isOpen,
  onClose,
  onCompanyUpdated
}: EditCompanyDialogProps) => {
  const [formData, setFormData] = useState<CompanyFormData | null>(null);
  
  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        address: company.address || "",
        contact_person: company.contact_person || "",
        contact_email: company.contact_email,
        contact_phone: company.contact_phone || "",
        contact_role: company.contact_role || "app_owner",
        domains: company.domains || [],
      });
    }
  }, [company]);
  
  const handleUpdateCompany = async (data: CompanyFormData) => {
    if (!company) return;
    
    try {
      // Use the generic form of .from() to avoid TypeScript errors
      const { error } = await supabase
        .from('companies')
        .update({
          name: data.name,
          address: data.address || null,
          contact_person: data.contact_person || null,
          contact_email: data.contact_email,
          contact_phone: data.contact_phone || null,
          contact_role: data.contact_role,
          domains: data.domains
        })
        .eq('id', company.id) as {
          error: Error | null;
        };
      
      if (error) {
        console.error('Error updating company:', error);
        toast.error('Failed to update company');
        return;
      }
      
      // Create updated company object
      const updatedCompany: Company = {
        ...company,
        name: data.name,
        address: data.address || null,
        contact_person: data.contact_person || null,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone || null,
        contact_role: data.contact_role,
        domains: data.domains
      };
      
      onCompanyUpdated(updatedCompany);
      toast.success("Company updated successfully");
      onClose();
    } catch (error) {
      console.error('Exception when updating company:', error);
      toast.error('An error occurred while updating company');
    }
  };
  
  if (!formData) {
    return null;
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
          <DialogDescription>
            Update company information
          </DialogDescription>
        </DialogHeader>
        
        <CompanyForm
          initialData={formData}
          onSubmit={handleUpdateCompany}
          onCancel={onClose}
          submitLabel="Save Changes"
        />
      </DialogContent>
    </Dialog>
  );
};
