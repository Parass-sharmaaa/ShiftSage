
import { useState } from "react";
import { UserRole } from "@/types";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
}

export const useUserDialogs = () => {
  const [editUser, setEditUser] = useState<null | User>(null);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const handleEditUser = (user: User) => {
    setEditUser(user);
    setIsEditDialogOpen(true);
  };
  
  return {
    editUser,
    setEditUser,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    isEditDialogOpen,
    setIsEditDialogOpen,
    handleEditUser
  };
};
