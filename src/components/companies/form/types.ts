import { UserRole } from "@/types";

export interface CompanyFormData {
  name: string;
  contact_person: string;
  contact_email: string;
  contact_role: UserRole;
  contact_phone?: string;
  address?: string;
  domains: string[];
  contact_password?: string;
}
