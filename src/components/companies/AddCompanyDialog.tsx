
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
  contact_person: "",
  contact_email: "",
  contact_role: "app_owner",
  domains: [],
};

export const AddCompanyDialog = ({ onCompanyAdded }: AddCompanyDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleAddCompany = async (formData: CompanyFormData) => {
    try {
      setIsSubmitting(true);
      
      // Insert the company into Supabase
      const { data, error } = await supabase
        .from('companies')
        .insert({
          name: formData.name,
          contact_person: formData.contact_person || null,
          contact_email: formData.contact_email,
          contact_role: formData.contact_role,
          domains: formData.domains || []
        })
        .select();
      
      if (error) {
        console.error('Error adding company:', error);
        toast.error('Failed to add company');
        return;
      }
      
      if (data && data.length > 0) {
        onCompanyAdded(data[0] as Company);
        toast.success("Company added successfully");
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Exception when adding company:', error);
      toast.error('An error occurred while adding company');
    } finally {
      setIsSubmitting(false);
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
      
      <DialogContent className="max-w-lg">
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
          isSubmitting={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
};
