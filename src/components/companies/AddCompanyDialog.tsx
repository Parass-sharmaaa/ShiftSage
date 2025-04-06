
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types";
import { CompanyForm, CompanyFormData } from "./CompanyForm";

interface AddCompanyDialogProps {
  onCompanyAdded: (company: Company) => void;
}

const DEFAULT_COMPANY_DATA: CompanyFormData = {
  name: "",
  address: "",
  contact_person: "",
  contact_email: "",
  contact_phone: "",
  contact_role: "app_owner",
  domains: [],
};

export const AddCompanyDialog = ({ onCompanyAdded }: AddCompanyDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleAddCompany = async (formData: CompanyFormData) => {
    try {
      // Use the generic form of .from() to avoid TypeScript errors
      const { data, error } = await supabase
        .from('companies')
        .insert({
          name: formData.name,
          address: formData.address || null,
          contact_person: formData.contact_person || null,
          contact_email: formData.contact_email,
          contact_phone: formData.contact_phone || null,
          contact_role: formData.contact_role,
          domains: formData.domains
          // Note: password will be handled separately when user registration is implemented
        })
        .select() as {
          data: Company[] | null;
          error: Error | null;
        };
      
      if (error) {
        console.error('Error adding company:', error);
        toast.error('Failed to add company');
        return;
      }
      
      if (data && data.length > 0) {
        onCompanyAdded(data[0]);
        toast.success("Company added successfully");
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Exception when adding company:', error);
      toast.error('An error occurred while adding company');
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Building className="h-4 w-4" />
          Add Company
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Company</DialogTitle>
          <DialogDescription>
            Create a new company in ShiftSage
          </DialogDescription>
        </DialogHeader>
        
        <CompanyForm
          initialData={DEFAULT_COMPANY_DATA}
          onSubmit={handleAddCompany}
          onCancel={() => setIsOpen(false)}
          submitLabel="Add Company"
        />
      </DialogContent>
    </Dialog>
  );
};
