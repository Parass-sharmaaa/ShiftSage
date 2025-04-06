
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

const Companies = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  // Fetch companies from Supabase
  useEffect(() => {
    async function fetchCompanies() {
      try {
        setIsLoading(true);
        // Use the generic form of .from() to avoid TypeScript errors
        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .order('name', { ascending: true }) as { 
            data: Company[] | null; 
            error: Error | null;
          };
        
        if (error) {
          console.error('Error fetching companies:', error);
          toast.error('Failed to load companies');
          return;
        }
        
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
  
  const handleDeleteCompany = async (id: string) => {
    if (confirm("Are you sure you want to delete this company?")) {
      try {
        // Use the generic form of .from() to avoid TypeScript errors
        const { error } = await supabase
          .from('companies')
          .delete()
          .eq('id', id) as {
            error: Error | null;
          };
        
        if (error) {
          console.error('Error deleting company:', error);
          toast.error('Failed to delete company');
          return;
        }
        
        setCompanies(companies.filter(c => c.id !== id));
        toast.success("Company deleted successfully");
      } catch (error) {
        console.error('Exception when deleting company:', error);
        toast.error('An error occurred while deleting company');
      }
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
            onDelete={handleDeleteCompany}
          />
        </CardContent>
      </Card>
      
      <EditCompanyDialog
        company={currentCompany}
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onCompanyUpdated={handleCompanyUpdated}
      />
    </div>
  );
};

export default Companies;
