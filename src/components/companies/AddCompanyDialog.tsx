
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
      
      // For Supabase instances where direct signups are disabled,
      // we'll skip the user creation step and just create the company
      let userCreated = false;
      
      // First, create the user in Supabase Auth if password is provided
      if (formData.contact_email && formData.contact_password) {
        try {
          const { error: authError } = await supabase.auth.signUp({
            email: formData.contact_email,
            password: formData.contact_password,
            options: {
              data: {
                role: formData.contact_role,
                name: formData.contact_person || formData.contact_email,
                first_name: formData.contact_person ? formData.contact_person.split(' ')[0] : '',
                last_name: formData.contact_person ? formData.contact_person.split(' ').slice(1).join(' ') : '',
              },
            },
          });
          
          if (authError) {
            // Log the error but continue with company creation
            console.error('Error creating user:', authError);
            
            // Only show a toast if it's not a "signups disabled" error
            if (authError.message !== "Signups not allowed for this instance") {
              toast.error(`Failed to create user: ${authError.message}`);
              setIsSubmitting(false);
              return;
            }
          } else {
            userCreated = true;
          }
        } catch (authException) {
          console.error('Exception during user creation:', authException);
          // Continue with company creation even if user creation fails
        }
      }
      
      // Then insert the company into Supabase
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
        setIsSubmitting(false);
        return;
      }
      
      if (data && data.length > 0) {
        onCompanyAdded(data[0] as Company);
        
        if (userCreated) {
          toast.success("Company and user account created successfully");
        } else {
          toast.success("Company added successfully");
        }
        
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
