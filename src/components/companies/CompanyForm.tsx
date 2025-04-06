
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRole } from "@/types";
import { X, Plus } from "lucide-react";

export interface CompanyFormData {
  name: string;
  contact_person: string;
  contact_email: string;
  domains: string[];
  contact_role: string;
  contact_password?: string;
}

interface CompanyFormProps {
  initialData: CompanyFormData;
  onSubmit: (data: CompanyFormData) => void;
  onCancel: () => void;
  submitLabel: string;
}

const ROLE_OPTIONS: { label: string; value: UserRole }[] = [
  { label: "App Owner", value: "app_owner" },
  { label: "Super Admin", value: "super_admin" },
  { label: "HR", value: "hr" },
];

export const CompanyForm = ({ initialData, onSubmit, onCancel, submitLabel }: CompanyFormProps) => {
  const [formData, setFormData] = useState<CompanyFormData>(initialData);
  const [newDomain, setNewDomain] = useState("");
  
  const handleChange = (key: keyof CompanyFormData, value: string) => {
    setFormData({
      ...formData,
      [key]: value
    });
  };
  
  const handleAddDomain = () => {
    if (!newDomain) return;
    
    // Validate domain format
    if (!isValidDomain(newDomain)) {
      alert("Please enter a valid domain (e.g., example.com)");
      return;
    }
    
    // Add domain if it doesn't already exist
    if (!formData.domains.includes(newDomain)) {
      setFormData({
        ...formData,
        domains: [...formData.domains, newDomain]
      });
      setNewDomain("");
    } else {
      alert("This domain has already been added");
    }
  };
  
  const handleRemoveDomain = (domain: string) => {
    setFormData({
      ...formData,
      domains: formData.domains.filter(d => d !== domain)
    });
  };
  
  const handleSubmit = () => {
    if (!formData.name) {
      alert("Company name is required");
      return;
    }
    
    if (!formData.contact_email) {
      alert("Contact email is required");
      return;
    }
    
    onSubmit(formData);
  };
  
  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {/* Company Information */}
        <div>
          <Label htmlFor="company-name" className="text-base font-semibold">
            Company Information
          </Label>
          <div className="mt-2">
            <Label htmlFor="company-name" className="text-sm">
              Company Name <span className="text-red-500">*</span>
            </Label>
            <Input 
              id="company-name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        {/* Contact Information */}
        <div>
          <Label htmlFor="contact-section" className="text-base font-semibold">
            Contact Information
          </Label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            <div>
              <Label htmlFor="contact-person" className="text-sm">
                Contact Person
              </Label>
              <Input 
                id="contact-person"
                value={formData.contact_person}
                onChange={(e) => handleChange("contact_person", e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="contact-email" className="text-sm">
                Contact Email <span className="text-red-500">*</span>
              </Label>
              <Input 
                id="contact-email"
                type="email"
                value={formData.contact_email}
                onChange={(e) => handleChange("contact_email", e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <Label htmlFor="contact-role" className="text-sm">
                Contact Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.contact_role}
                onValueChange={(value) => handleChange("contact_role", value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="contact-password" className="text-sm">
                Contact Password
              </Label>
              <Input 
                id="contact-password"
                type="password"
                placeholder="Create password for contact person"
                value={formData.contact_password || ""}
                onChange={(e) => handleChange("contact_password", e.target.value)}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave blank to let user create their own password
              </p>
            </div>
          </div>
        </div>
        
        {/* Domain Management */}
        <div>
          <Label htmlFor="domains-section" className="text-base font-semibold">
            Company Domains
          </Label>
          <p className="text-xs text-muted-foreground mt-1 mb-2">
            Only email addresses from these domains will be allowed to join this company
          </p>
          
          <div className="flex gap-2">
            <Input 
              placeholder="example.com"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="flex-1"
            />
            <Button 
              type="button" 
              onClick={handleAddDomain}
              size="icon"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.domains.map(domain => (
              <div 
                key={domain}
                className="bg-muted px-3 py-1 rounded-full flex items-center gap-1 text-sm"
              >
                <span>{domain}</span>
                <button 
                  type="button" 
                  onClick={() => handleRemoveDomain(domain)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            {formData.domains.length === 0 && (
              <p className="text-xs text-muted-foreground italic">No domains added</p>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit}>{submitLabel}</Button>
      </div>
    </div>
  );
};

// Helper function to validate domain format
function isValidDomain(domain: string): boolean {
  // Basic domain validation (allows subdomains)
  const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
  return domainRegex.test(domain);
}
