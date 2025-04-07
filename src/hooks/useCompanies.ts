
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types";
import { toast } from "sonner";

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCompanies = async () => {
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
      
      // Map the data to the Company interface
      const mappedCompanies = data.map((item: any): Company => ({
        id: item.id,
        name: item.name,
        contact_person: item.contact_person,
        contact_email: item.contact_email,
        contact_role: item.contact_role || 'app_owner',
        domains: item.domains || [],
        is_deleted: item.is_deleted
      }));
      
      setCompanies(mappedCompanies);
    } catch (error) {
      console.error('Exception when fetching companies:', error);
      toast.error('An error occurred while loading companies');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const addCompany = (company: Company) => {
    setCompanies([...companies, company]);
  };

  const updateCompany = (updatedCompany: Company) => {
    setCompanies(companies.map(c => c.id === updatedCompany.id ? updatedCompany : c));
  };

  const removeCompany = (id: string) => {
    setCompanies(companies.filter(c => c.id !== id));
  };

  return {
    companies,
    isLoading,
    fetchCompanies,
    addCompany,
    updateCompany,
    removeCompany
  };
}
