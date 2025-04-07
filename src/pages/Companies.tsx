
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
} from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types";
import { toast } from "sonner";
import { CompanyList } from "@/components/companies/CompanyList";
import { AddCompanyDialog } from "@/components/companies/AddCompanyDialog";
import { EditCompanyDialog } from "@/components/companies/EditCompanyDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const Companies = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Fetch companies from Supabase
  useEffect(() => {
    async function fetchCompanies() {
      try {
        setIsLoading(true);
        
        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .eq('is_deleted', false) // Only fetch non-deleted companies
          .order('name', { ascending: true });
        
        if (error) {
          console.error('Error fetching companies:', error);
          toast.error('Failed to load companies');
          return;
        }
        
        console.log('Fetched companies:', data);
        setCompanies(data || []);
      } catch (error) {
        console.error('Exception when fetching companies:', error);
        toast.error('An error occurred while loading companies');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchCompanies();
  }, []);
  
  if (user?.role !== 'app_owner') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Access Denied</h1>
          <p className="text-muted-foreground">
            Only App Owners can access this page.
          </p>
        </div>
      </div>
    );
  }
  
  const handleCompanyAdded = (company: Company) => {
    setCompanies([...companies, company]);
  };
  
  const handleEditCompany = (company: Company) => {
    setCurrentCompany(company);
    setIsEditDialogOpen(true);
  };
  
  const handleCompanyUpdated = (updatedCompany: Company) => {
    setCompanies(companies.map(c => c.id === updatedCompany.id ? updatedCompany : c));
  };
  
  const handleConfirmDeleteCompany = (id: string) => {
    setCompanyToDelete(id);
    setIsDeleteDialogOpen(true);
  };
  
  const handleDeleteCompany = async () => {
    if (!companyToDelete) return;
    
    try {
      setIsDeleting(true);
      
      // First, check if there are any departments linked to this company
      const { data: departments, error: deptCheckError } = await supabase
        .from('departments')
        .select('id')
        .eq('company_id', companyToDelete);
      
      if (deptCheckError) {
        console.error('Error checking departments:', deptCheckError);
        toast.error('Failed to check departments');
        return;
      }
      
      // If departments exist, we need to handle them first
      if (departments && departments.length > 0) {
        // Find another company to reassign departments to
        const { data: otherCompanies, error: companyError } = await supabase
          .from('companies')
          .select('id')
          .neq('id', companyToDelete)
          .eq('is_deleted', false)
          .limit(1);
        
        if (companyError) {
          console.error('Error finding alternative company:', companyError);
          toast.error('Failed to find alternative company for departments');
          return;
        }
        
        if (!otherCompanies || otherCompanies.length === 0) {
          toast.error("Cannot delete this company as it has departments and there's no other company to reassign them to");
          setIsDeleting(false);
          setIsDeleteDialogOpen(false);
          return;
        }
        
        const newCompanyId = otherCompanies[0].id;
        
        // Reassign departments to the other company
        const { error: deptUpdateError } = await supabase
          .from('departments')
          .update({ company_id: newCompanyId })
          .eq('company_id', companyToDelete);
        
        if (deptUpdateError) {
          console.error('Error reassigning departments:', deptUpdateError);
          toast.error('Failed to reassign departments');
          return;
        }
        
        toast.success(`Departments reassigned to another company`);
      }
      
      // Now soft delete the company
      const { error } = await supabase
        .from('companies')
        .update({ is_deleted: true })
        .eq('id', companyToDelete);
      
      if (error) {
        console.error('Error soft-deleting company:', error);
        toast.error(`Failed to delete company: ${error.message}`);
        return;
      }
      
      // Remove the company from the UI
      setCompanies(companies.filter(c => c.id !== companyToDelete));
      toast.success("Company deleted successfully");
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('Exception when deleting company:', error);
      toast.error('An error occurred while deleting company');
    } finally {
      setIsDeleting(false);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Companies</h1>
          <p className="text-muted-foreground">
            Create and manage companies using ShiftSage
          </p>
        </div>
        
        <AddCompanyDialog onCompanyAdded={handleCompanyAdded} />
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Company List</CardTitle>
          <CardDescription>All companies using ShiftSage</CardDescription>
        </CardHeader>
        <CardContent>
          <CompanyList
            companies={companies}
            isLoading={isLoading}
            onEdit={handleEditCompany}
            onDelete={handleConfirmDeleteCompany}
          />
        </CardContent>
      </Card>
      
      <EditCompanyDialog
        company={currentCompany}
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onCompanyUpdated={handleCompanyUpdated}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the company from view. Any departments belonging to this company will be reassigned to another company if possible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteCompany}
              className={cn(buttonVariants({ variant: "destructive" }))}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Companies;
