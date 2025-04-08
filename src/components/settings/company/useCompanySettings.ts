
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"
import { safeLog, safeErrorLog } from "@/utils/logging"
import { useAuth } from "@/contexts/auth"
import { getFormDefaultValues } from "./useCompanySettingsUtils"
import { supabase } from "@/integrations/supabase/client"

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
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('company_id')
            .eq('id', user.id)
            .single();
            
          if (profileError) {
            console.error("Error fetching user profile:", profileError);
            setError("Failed to load user profile");
            toast.error("Unable to load user information");
            setIsLoading(false);
            return;
          }
          
          userCompanyId = profileData.company_id;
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
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('name, id, max_overtime_hours, week_start_day')
          .eq('id', userCompanyId)
          .single();
        
        if (companyError) {
          console.error("Error fetching company:", companyError);
          setError(`Failed to load company information: ${companyError.message}`);
          toast.error("Failed to load company information");
          setIsLoading(false);
          return;
        }
        
        if (!companyData) {
          console.error("DEBUG: No company found with ID", userCompanyId);
          setError(`No company found with ID ${userCompanyId}`);
          toast.error("Company not found");
          setIsLoading(false);
          return;
        }
        
        console.log("DEBUG: Found company data:", companyData);
        safeLog(`Found company data:`, companyData);
        
        // Create settings object from company data
        const settingsData: CompanySettings = {
          id: companyData.id,
          company_name: companyData.name,
          companyName: companyData.name,
          max_overtime_hours: companyData.max_overtime_hours,
          maxOvertimeHours: companyData.max_overtime_hours,
          week_start_day: companyData.week_start_day,
          weekStartDay: companyData.week_start_day
        };
        
        setSettings(settingsData);
        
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
      
      const overtimeHours = typeof data.maxOvertimeHours === 'string' 
        ? parseFloat(data.maxOvertimeHours) 
        : data.maxOvertimeHours;
      
      // Update company table with all settings
      const { error: updateError } = await supabase
        .from('companies')
        .update({ 
          name: data.companyName,
          max_overtime_hours: overtimeHours,
          week_start_day: data.weekStartDay
        })
        .eq('id', companyId);
      
      if (updateError) {
        console.error("DEBUG: Error updating company settings:", updateError);
        setError(`Failed to save settings: ${updateError.message}`);
        toast.error("Failed to save company settings");
        setIsLoading(false);
        return;
      }
      
      // Update user profile if available
      if (user && user.id) {
        try {
          await supabase
            .from('profiles')
            .update({ 
              name: data.companyName,
              updated_at: new Date().toISOString()
            })
            .eq('id', user.id);
        } catch (error) {
          // Non-critical error, just log it
          console.error("Failed to update user profile:", error);
        }
      }
      
      console.log("DEBUG: Successfully saved company settings");
      toast.success("Company settings saved successfully");
      await fetchCompanySettings();
      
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
