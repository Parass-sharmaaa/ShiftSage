
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"
import { safeLog, safeErrorLog } from "@/utils/logging"
import { useAuth } from "@/contexts/auth"
import { getFormDefaultValues } from "./useCompanySettingsUtils"
import { 
  fetchCompanyById,
  fetchCompanySettingsByName,
  fetchUserCompanyId,
  updateCompanyName,
  updateUserProfile,
  saveCompanySettings
} from "@/services/companySettingsService"

export function useCompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const { user } = useAuth()
  
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "",
    maxOvertimeHours: "",
    weekStartDay: "monday"
  }

  useEffect(() => {
    fetchCompanySettings()
  }, [user?.companyId])

  async function fetchCompanySettings() {
    try {
      safeLog("Fetching company settings")
      setIsLoading(true)
      setError(null)
      
      console.log("DEBUG: fetchCompanySettings - User:", user ? {
        id: user.id,
        email: user.email,
        companyId: user.companyId,
        companyName: user.companyName
      } : "no user");
      
      let userCompanyId = user?.companyId;
      
      if (!userCompanyId) {
        console.log("DEBUG: No company ID in user object, checking profiles table directly");
        
        if (!user || !user.id) {
          console.error("DEBUG: No user ID found");
          setError("No user ID found");
          toast.error("Unable to load user information");
          setIsLoading(false);
          return;
        }
        
        try {
          const { companyId: fetchedCompanyId } = await fetchUserCompanyId(user.id);
          userCompanyId = fetchedCompanyId;
        } catch (error: any) {
          setError(error.message);
          toast.error(error.message);
          setIsLoading(false);
          return;
        }
      }
      
      if (!userCompanyId) {
        console.error("DEBUG: No company ID found after all checks");
        setError("No company ID found for the current user");
        toast.error("Unable to load company settings. No company assigned to your account.");
        setIsLoading(false);
        return;
      }
      
      setCompanyId(userCompanyId);
      
      try {
        const companyData = await fetchCompanyById(userCompanyId);
        const companyName = companyData.name;
        setCompanyId(companyData.id);
        
        console.log("DEBUG: Found company name:", companyName);
        safeLog(`Found company name: ${companyName}`);
        
        try {
          const settingsData = await fetchCompanySettingsByName(companyName);
          if (settingsData) {
            setSettings(settingsData);
          } else {
            setError("Company settings have not been configured");
            toast.error("Company settings not found");
          }
        } catch (error: any) {
          setError(error.message);
          toast.error("Failed to load company settings");
        }
      } catch (error: any) {
        setError(error.message);
        toast.error(error.message);
      }
    } catch (error: any) {
      console.error("DEBUG: Exception in fetchCompanySettings", error);
      safeErrorLog("CompanySettings", error, "Error in fetchCompanySettings");
      setError(`Error loading settings: ${error.message || "Unknown error"}`);
      toast.error("An error occurred while loading settings");
    } finally {
      setIsLoading(false);
    }
  }

  const handleSaveSettings = async (data: CompanyFormValues) => {
    try {
      console.log("DEBUG: Saving company settings:", data)
      safeLog("Saving company settings:", data)
      setIsLoading(true)
      
      if (!companyId) {
        console.error("DEBUG: Cannot save settings - no company ID")
        setError("Cannot save settings: No company ID")
        toast.error("Failed to save: No company ID found")
        setIsLoading(false)
        return
      }
      
      // Update company name
      try {
        await updateCompanyName(companyId, data.companyName);
      } catch (error: any) {
        toast.error("Failed to update company name");
        setIsLoading(false);
        return;
      }
      
      // Update user profile if available
      if (user && user.id) {
        try {
          await updateUserProfile(user.id, data.companyName, companyId);
        } catch (error) {
          // Non-critical error, just log it
          console.error("Failed to update user profile:", error);
        }
      }
      
      // Save company settings
      try {
        await saveCompanySettings(data.companyName, data.maxOvertimeHours, data.weekStartDay);
        console.log("DEBUG: Successfully saved company settings");
        toast.success("Company settings saved successfully");
        await fetchCompanySettings();
      } catch (error: any) {
        console.error("DEBUG: Error saving settings:", error);
        safeErrorLog("CompanySettings", error, "Error saving settings");
        toast.error("Failed to save company settings");
      }
    } catch (error: any) {
      console.error("DEBUG: Exception in saveSettings:", error);
      safeErrorLog("CompanySettings", error, "Exception in saveSettings");
      toast.error("An error occurred while saving settings");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isLoading,
    settings,
    error,
    defaultValues: getFormDefaultValues(settings),
    saveSettings: handleSaveSettings
  }
}
