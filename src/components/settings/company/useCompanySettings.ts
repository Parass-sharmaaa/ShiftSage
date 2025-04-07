
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"
import { safeLog, safeErrorLog } from "@/utils/logging"
import { useAuth } from "@/contexts/auth"

export function useCompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const { user } = useAuth()
  
  // Default values for the form
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "",
    maxOvertimeHours: "",
    weekStartDay: "monday"
  }

  // Fetch existing settings on hook mount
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
      
      // Use companyId directly from user object if available
      let userCompanyId = user?.companyId;
      
      // If user.companyId is null, try to get it from the profiles table directly
      if (!userCompanyId) {
        console.log("DEBUG: No company ID in user object, checking profiles table directly");
        
        if (!user || !user.id) {
          console.error("DEBUG: No user ID found");
          setError("No user ID found");
          toast.error("Unable to load user information");
          setIsLoading(false);
          return;
        }
        
        // Try to get company ID directly from profiles table
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('company_id, companies:company_id(name)')
          .eq('id', user.id)
          .single();
        
        console.log("DEBUG: Profile query result:", { profileData, profileError });
        
        if (profileError || !profileData) {
          console.error("DEBUG: Error fetching profile or no profile found", profileError);
          setError("No company association found for your account");
          toast.error("Your account is not associated with any company");
          setIsLoading(false);
          return;
        }
        
        if (!profileData.company_id) {
          console.error("DEBUG: No company_id in profile", profileData);
          setError("No company ID found in your profile");
          toast.error("Your profile doesn't have a company association");
          setIsLoading(false);
          return;
        }
        
        userCompanyId = profileData.company_id;
        // Fix this line - companies is a property containing the joined data, not an array
        const companyName = profileData.companies ? profileData.companies.name : null;
        console.log("DEBUG: Found company ID from profiles table:", userCompanyId, "with name:", companyName);
      }
      
      if (!userCompanyId) {
        console.error("DEBUG: No company ID found after all checks");
        setError("No company ID found for the current user");
        toast.error("Unable to load company settings. No company assigned to your account.");
        setIsLoading(false);
        return;
      }
      
      setCompanyId(userCompanyId);
      console.log("DEBUG: Using company ID for settings:", userCompanyId);
      
      // First, fetch the company data from companies table
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('name, id')
        .eq('id', userCompanyId)
        .maybeSingle();
      
      console.log("DEBUG: Company data query result:", { companyData, companyError });
        
      if (companyError) {
        console.error("Error fetching company info:", companyError);
        safeLog(`Error fetching company: ${companyError.message}`);
        setError(`Failed to load company information: ${companyError.message}`);
        toast.error("Failed to load company information");
        setIsLoading(false);
        return;
      } 
      
      if (!companyData) {
        console.error("DEBUG: No company found with ID", userCompanyId);
        safeLog("No company data found for the given ID");
        setError(`No company found with ID ${userCompanyId}`);
        toast.error("Company information not found");
        setIsLoading(false);
        return;
      }
      
      const companyName = companyData.name;
      setCompanyId(companyData.id);
      console.log("DEBUG: Found company name:", companyName);
      safeLog(`Found company name: ${companyName}`);
      
      // Then get company settings
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .eq('company_name', companyName) // Filter by company name
        .limit(1)
        .maybeSingle();
      
      console.log("DEBUG: Company settings query result:", { data, error });
      
      if (error) {
        console.error("Error fetching company settings:", error);
        safeLog(`Supabase error code: ${error.code}, message: ${error.message}`);
        setError(`Failed to load settings: ${error.message}`);
        toast.error("Failed to load company settings");
        setIsLoading(false);
        return;
      }
      
      if (data) {
        console.log("DEBUG: Loaded company settings:", data);
        safeLog("Company settings loaded:", data);
        // Convert from DB snake_case to our camelCase
        const mappedSettings: CompanySettings = {
          id: data.id,
          company_name: companyName,
          companyName: companyName,
          max_overtime_hours: data.max_overtime_hours,
          maxOvertimeHours: data.max_overtime_hours,
          week_start_day: data.week_start_day,
          weekStartDay: data.week_start_day,
          created_at: data.created_at,
          updated_at: data.updated_at
        };
        console.log("DEBUG: Mapped settings:", mappedSettings);
        safeLog("Mapped settings:", mappedSettings);
        setSettings(mappedSettings);
      } else {
        // No settings found - unlike before, we'll just show an error instead of creating defaults
        console.error("DEBUG: No company settings found in database");
        safeLog("No company settings found in database");
        setError("Company settings have not been configured");
        toast.error("Company settings not found");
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

  const saveSettings = async (data: CompanyFormValues) => {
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
      
      // First update the company name in the companies table
      console.log(`DEBUG: Updating company name to ${data.companyName} in companies table for ID ${companyId}`)
      safeLog(`Updating company name to ${data.companyName} in companies table`)
      const { error: companyError } = await supabase
        .from('companies')
        .update({ 
          name: data.companyName,
          updated_at: new Date().toISOString()
        })
        .eq('id', companyId)
        
      if (companyError) {
        console.error("DEBUG: Error updating company name:", companyError)
        safeErrorLog("CompanySettings", companyError, "Error updating company name")
        toast.error("Failed to update company name")
        setIsLoading(false)
        return
      }
      
      // Also update the user's profile if they have one
      if (user && user.id) {
        console.log(`DEBUG: Updating profile for user ${user.id} with company name ${data.companyName}`)
        safeLog(`Updating company name in user profile for user ${user.id}`)
        
        // First check if the user's profile has a company_id
        const { data: profileData, error: profileQueryError } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', user.id)
          .single()
          
        console.log("DEBUG: Profile check result:", { profileData, profileQueryError })
        
        if (!profileQueryError && profileData) {
          // If profile exists but has no company_id, update it
          if (!profileData.company_id) {
            console.log(`DEBUG: Profile exists but no company_id, updating with ${companyId}`)
            
            const { error: profileUpdateError } = await supabase
              .from('profiles')
              .update({ 
                name: data.companyName,
                company_id: companyId,
                updated_at: new Date().toISOString()
              })
              .eq('id', user.id)
              
            if (profileUpdateError) {
              console.error("DEBUG: Error updating profile:", profileUpdateError)
              safeLog(`Warning: Could not update profile: ${profileUpdateError.message}`)
              // Non-blocking - we continue even if this fails
            } else {
              console.log("DEBUG: Successfully updated profile with company_id")
            }
          } else {
            // Just update the name
            const { error: profileError } = await supabase
              .from('profiles')
              .update({ 
                name: data.companyName,
                updated_at: new Date().toISOString()
              })
              .eq('id', user.id)
              
            if (profileError) {
              console.error("DEBUG: Error updating profile:", profileError)
              safeLog(`Warning: Could not update profile: ${profileError.message}`)
              // Non-blocking - we continue even if this fails
            }
          }
        }
      }
      
      // Check if we have existing settings to update
      const { data: existingSettings, error: checkError } = await supabase
        .from('company_settings')
        .select('id')
        .limit(1)
        .maybeSingle()
      
      console.log("DEBUG: Existing settings check:", { existingSettings, checkError })
      
      if (checkError) {
        console.error("DEBUG: Error checking existing settings:", checkError)
        toast.error("Failed to save company settings")
        setIsLoading(false)
        return
      }
      
      const now = new Date().toISOString()
      let saveError = null
      
      if (existingSettings && existingSettings.id) {
        console.log("DEBUG: Updating existing company settings with ID:", existingSettings.id)
        safeLog("Updating existing company settings")
        // Update existing settings
        const { error } = await supabase
          .from('company_settings')
          .update({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay,
            updated_at: now
          })
          .eq('id', existingSettings.id)
        
        console.log("DEBUG: Update company settings result:", { error })
        saveError = error
      } else {
        console.log("DEBUG: Creating new company settings")
        safeLog("Creating new company settings")
        // Insert new settings
        const { error } = await supabase
          .from('company_settings')
          .insert({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay,
            updated_at: now
          })
        
        console.log("DEBUG: Insert company settings result:", { error })
        saveError = error
      }
      
      if (saveError) {
        console.error("DEBUG: Error saving settings:", saveError)
        safeErrorLog("CompanySettings", saveError, "Error saving settings")
        toast.error("Failed to save company settings")
      } else {
        console.log("DEBUG: Successfully saved company settings")
        toast.success("Company settings saved successfully")
        // Refresh data after save
        await fetchCompanySettings()
      }
    } catch (error: any) {
      console.error("DEBUG: Exception in saveSettings:", error)
      safeErrorLog("CompanySettings", error, "Exception in saveSettings")
      toast.error("An error occurred while saving settings")
    } finally {
      setIsLoading(false)
    }
  }

  // Prepare form values from settings
  const getFormValues = (): Partial<CompanyFormValues> => {
    try {
      if (!settings) {
        console.log("DEBUG: No settings found, returning default values")
        return defaultValues
      }
      
      console.log("DEBUG: Getting form values from settings:", settings)
      safeLog("Getting form values from settings", settings)
      
      return {
        companyName: settings.companyName || "",
        maxOvertimeHours: settings.maxOvertimeHours?.toString() || "",
        weekStartDay: settings.weekStartDay || "monday"
      }
    } catch (error) {
      console.error("DEBUG: Error preparing form values:", error)
      safeErrorLog("CompanySettings", error, "Error preparing form values")
      return defaultValues
    }
  }

  return {
    isLoading,
    settings,
    error,
    defaultValues: getFormValues(),
    saveSettings
  }
}
