
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Company interface
interface Company {
  id: string;
  name: string;
  address: string | null;
  contact_person: string | null;
  contact_email: string;
  contact_phone: string | null;
  created_at?: string;
}

const Companies = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [newCompany, setNewCompany] = useState({
    name: "",
    address: "",
    contact_person: "",
    contact_email: "",
    contact_phone: ""
  });
  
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
  
  const handleAddCompany = async () => {
    if (!newCompany.name || !newCompany.contact_email) {
      toast.error("Company name and contact email are required");
      return;
    }
    
    try {
      // Use the generic form of .from() to avoid TypeScript errors
      const { data, error } = await supabase
        .from('companies')
        .insert({
          name: newCompany.name,
          address: newCompany.address || null,
          contact_person: newCompany.contact_person || null,
          contact_email: newCompany.contact_email,
          contact_phone: newCompany.contact_phone || null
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
        setCompanies([...companies, data[0]]);
      }
      
      setNewCompany({
        name: "",
        address: "",
        contact_person: "",
        contact_email: "",
        contact_phone: ""
      });
      setIsAddDialogOpen(false);
      toast.success("Company added successfully");
    } catch (error) {
      console.error('Exception when adding company:', error);
      toast.error('An error occurred while adding company');
    }
  };
  
  const handleEditCompany = (company: Company) => {
    setCurrentCompany(company);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateCompany = async () => {
    if (!currentCompany || !currentCompany.name || !currentCompany.contact_email) {
      toast.error("Company name and contact email are required");
      return;
    }
    
    try {
      // Use the generic form of .from() to avoid TypeScript errors
      const { error } = await supabase
        .from('companies')
        .update({
          name: currentCompany.name,
          address: currentCompany.address,
          contact_person: currentCompany.contact_person,
          contact_email: currentCompany.contact_email,
          contact_phone: currentCompany.contact_phone
        })
        .eq('id', currentCompany.id) as {
          error: Error | null;
        };
      
      if (error) {
        console.error('Error updating company:', error);
        toast.error('Failed to update company');
        return;
      }
      
      setCompanies(companies.map(c => c.id === currentCompany.id ? currentCompany : c));
      setIsEditDialogOpen(false);
      toast.success("Company updated successfully");
    } catch (error) {
      console.error('Exception when updating company:', error);
      toast.error('An error occurred while updating company');
    }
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
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              Add Company
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Company</DialogTitle>
              <DialogDescription>
                Create a new company in ShiftSage
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="company-name">Company Name *</Label>
                <Input 
                  id="company-name"
                  value={newCompany.name}
                  onChange={(e) => setNewCompany({...newCompany, name: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="company-address">Address</Label>
                <Input 
                  id="company-address"
                  value={newCompany.address}
                  onChange={(e) => setNewCompany({...newCompany, address: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="contact-person">Contact Person</Label>
                <Input 
                  id="contact-person"
                  value={newCompany.contact_person}
                  onChange={(e) => setNewCompany({...newCompany, contact_person: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Contact Email *</Label>
                <Input 
                  id="contact-email"
                  type="email"
                  value={newCompany.contact_email}
                  onChange={(e) => setNewCompany({...newCompany, contact_email: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="contact-phone">Contact Phone</Label>
                <Input 
                  id="contact-phone"
                  value={newCompany.contact_phone}
                  onChange={(e) => setNewCompany({...newCompany, contact_phone: e.target.value})}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddCompany}>Add Company</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        
        {/* Edit Company Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Company</DialogTitle>
              <DialogDescription>
                Update company information
              </DialogDescription>
            </DialogHeader>
            
            {currentCompany && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-company-name">Company Name *</Label>
                  <Input 
                    id="edit-company-name"
                    value={currentCompany.name}
                    onChange={(e) => setCurrentCompany({...currentCompany, name: e.target.value})}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="edit-company-address">Address</Label>
                  <Input 
                    id="edit-company-address"
                    value={currentCompany.address || ''}
                    onChange={(e) => setCurrentCompany({...currentCompany, address: e.target.value})}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="edit-contact-person">Contact Person</Label>
                  <Input 
                    id="edit-contact-person"
                    value={currentCompany.contact_person || ''}
                    onChange={(e) => setCurrentCompany({...currentCompany, contact_person: e.target.value})}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="edit-contact-email">Contact Email *</Label>
                  <Input 
                    id="edit-contact-email"
                    type="email"
                    value={currentCompany.contact_email}
                    onChange={(e) => setCurrentCompany({...currentCompany, contact_email: e.target.value})}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="edit-contact-phone">Contact Phone</Label>
                  <Input 
                    id="edit-contact-phone"
                    value={currentCompany.contact_phone || ''}
                    onChange={(e) => setCurrentCompany({...currentCompany, contact_phone: e.target.value})}
                  />
                </div>
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateCompany}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Company List</CardTitle>
          <CardDescription>All companies using ShiftSage</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : companies.length === 0 ? (
            <div className="text-center py-8">
              <Building className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No companies yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your first company to get started
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell className="font-medium">{company.name}</TableCell>
                    <TableCell>{company.contact_person || '-'}</TableCell>
                    <TableCell>{company.contact_email}</TableCell>
                    <TableCell>{company.contact_phone || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleEditCompany(company)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDeleteCompany(company.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Companies;
