
import { useState } from "react";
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

// Mock company data
const mockCompanies = [
  {
    id: "1",
    name: "JG Containers Inc.",
    address: "123 Industrial Way, Springfield, IL",
    contactPerson: "John Gardner",
    contactEmail: "john@jgcontainers.com",
    contactPhone: "(555) 123-4567",
    createdAt: "2024-01-15T10:30:00Z"
  }
];

const Companies = () => {
  const { user } = useAuth();
  const [companies, setCompanies] = useState(mockCompanies);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: "",
    address: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: ""
  });
  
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
  
  const handleAddCompany = () => {
    if (!newCompany.name || !newCompany.contactEmail) {
      toast.error("Company name and contact email are required");
      return;
    }
    
    const company = {
      ...newCompany,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    setCompanies([...companies, company]);
    setNewCompany({
      name: "",
      address: "",
      contactPerson: "",
      contactEmail: "",
      contactPhone: ""
    });
    setIsAddDialogOpen(false);
    toast.success("Company added successfully");
  };
  
  const handleDeleteCompany = (id: string) => {
    if (confirm("Are you sure you want to delete this company?")) {
      setCompanies(companies.filter(c => c.id !== id));
      toast.success("Company deleted successfully");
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
                  value={newCompany.contactPerson}
                  onChange={(e) => setNewCompany({...newCompany, contactPerson: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="contact-email">Contact Email *</Label>
                <Input 
                  id="contact-email"
                  type="email"
                  value={newCompany.contactEmail}
                  onChange={(e) => setNewCompany({...newCompany, contactEmail: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="contact-phone">Contact Phone</Label>
                <Input 
                  id="contact-phone"
                  value={newCompany.contactPhone}
                  onChange={(e) => setNewCompany({...newCompany, contactPhone: e.target.value})}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddCompany}>Add Company</Button>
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
          {companies.length === 0 ? (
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
                    <TableCell>{company.contactPerson}</TableCell>
                    <TableCell>{company.contactEmail}</TableCell>
                    <TableCell>{company.contactPhone}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon">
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
