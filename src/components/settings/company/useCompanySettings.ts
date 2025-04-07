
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
  }, [])

  async function fetchCompanySettings() {
    try {
      safeLog("Fetching company settings")
      setIsLoading(true)
      setError(null)
      
      if (!user || !user.companyId) {
        setError("No company ID found for the current user")
        toast.error("Unable to load company settings. No company assigned to your account.")
        setIsLoading(false)
        return
      }
      
      safeLog(`User has company ID: ${user.companyId}`)
      
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('name, id')
        .eq('id', user.companyId)
        .maybeSingle()
        
      if (companyError) {
        console.error("Error fetching company info:", companyError)
        safeLog(`Error fetching company: ${companyError.message}`)
        setError(`Failed to load company information: ${companyError.message}`)
        toast.error("Failed to load company information")
        setIsLoading(false)
        return
      } 
      
      if (!companyData) {
        safeLog("No company data found for the given ID")
        setError(`No company found with ID ${user.companyId}`)
        toast.error("Company information not found")
        setIsLoading(false)
        return
      }
      
      const companyName = companyData.name
      setCompanyId(companyData.id)
      safeLog(`Found company name: ${companyName}`)
      
      // Then get company settings
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .limit(1)
        .maybeSingle()
      
      if (error) {
        console.error("Error fetching company settings:", error)
        safeLog(`Supabase error code: ${error.code}, message: ${error.message}`)
        setError(`Failed to load settings: ${error.message}`)
        toast.error("Failed to load company settings")
        setIsLoading(false)
        return
      }
      
      if (data) {
        safeLog("Company settings loaded:", data)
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
        }
        safeLog("Mapped settings:", mappedSettings)
        setSettings(mappedSettings)
      } else {
        // No settings found - unlike before, we'll just show an error instead of creating defaults
        safeLog("No company settings found in database")
        setError("Company settings have not been configured")
        toast.error("Company settings not found")
      }
    } catch (error: any) {
      safeErrorLog("CompanySettings", error, "Error in fetchCompanySettings")
      setError(`Error loading settings: ${error.message || "Unknown error"}`)
      toast.error("An error occurred while loading settings")
    } finally {
      setIsLoading(false)
    }
  }

  const saveSettings = async (data: CompanyFormValues) => {
    try {
      safeLog("Saving company settings:", data)
      setIsLoading(true)
      
      if (!companyId) {
        setError("Cannot save settings: No company ID")
        toast.error("Failed to save: No company ID found")
        setIsLoading(false)
        return
      }
      
      // First update the company name in the companies table
      safeLog(`Updating company name to ${data.companyName} in companies table`)
      const { error: companyError } = await supabase
        .from('companies')
        .update({ 
          name: data.companyName,
          updated_at: new Date().toISOString()
        })
        .eq('id', companyId)
        
      if (companyError) {
        safeErrorLog("CompanySettings", companyError, "Error updating company name")
        toast.error("Failed to update company name")
        setIsLoading(false)
        return
      }
      
      // Also update the user's profile if they have one
      if (user && user.id) {
        safeLog(`Updating company name in user profile for user ${user.id}`)
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ 
            name: data.companyName,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id)
          
        if (profileError) {
          safeLog(`Warning: Could not update profile: ${profileError.message}`)
          // Non-blocking - we continue even if this fails
        }
      }
      
      // Check if we have existing settings to update
      const { data: existingSettings, error: checkError } = await supabase
        .from('company_settings')
        .select('id')
        .limit(1)
        .maybeSingle()
      
      if (checkError) {
        console.error("Error checking existing settings:", checkError)
        toast.error("Failed to save company settings")
        setIsLoading(false)
        return
      }
      
      const now = new Date().toISOString()
      let saveError = null
      
      if (existingSettings && existingSettings.id) {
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
        
        saveError = error
      } else {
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
        
        saveError = error
      }
      
      if (saveError) {
        safeErrorLog("CompanySettings", saveError, "Error saving settings")
        toast.error("Failed to save company settings")
      } else {
        toast.success("Company settings saved successfully")
        // Refresh data after save
        await fetchCompanySettings()
      }
    } catch (error: any) {
      safeErrorLog("CompanySettings", error, "Exception in saveSettings")
      toast.error("An error occurred while saving settings")
    } finally {
      setIsLoading(false)
    }
  }

  // Prepare form values from settings
  const getFormValues = (): Partial<CompanyFormValues> => {
    try {
      if (!settings) return defaultValues
      
      safeLog("Getting form values from settings", settings)
      
      return {
        companyName: settings.companyName || "",
        maxOvertimeHours: settings.maxOvertimeHours?.toString() || "",
        weekStartDay: settings.weekStartDay || "monday"
      }
    } catch (error) {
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
