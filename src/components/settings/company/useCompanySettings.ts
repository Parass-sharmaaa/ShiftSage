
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
      
      // First, get the user's company information from their profile
      let companyName = "My Company"; // Default fallback
      
      if (user && user.companyId) {
        safeLog(`User has company ID: ${user.companyId}`)
        
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('name, id')
          .eq('id', user.companyId)
          .maybeSingle()
          
        if (companyError) {
          console.error("Error fetching company info:", companyError)
          safeLog(`Error fetching company: ${companyError.message}`)
        } else if (companyData) {
          companyName = companyData.name
          setCompanyId(companyData.id)
          safeLog(`Found company name: ${companyName}`)
        } else {
          safeLog("No company data found for the given ID")
        }
      } else {
        safeLog("No company ID in user profile, using default company name")
      }
      
      // Then get or create company settings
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
        return
      }
      
      if (data) {
        safeLog("Company settings loaded:", data)
        // Convert from DB snake_case to our camelCase
        const mappedSettings: CompanySettings = {
          id: data.id,
          company_name: companyName, // Use the company name from the profile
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
        // No settings found, this could be first use - let's create default settings
        safeLog("No company settings found, will use defaults")
        await createDefaultSettings(companyName)
      }
    } catch (error: any) {
      safeErrorLog("CompanySettings", error, "Error in fetchCompanySettings")
      setError(`Error loading settings: ${error.message || "Unknown error"}`)
      toast.error("An error occurred while loading settings")
    } finally {
      setIsLoading(false)
    }
  }

  // Create default settings if none exist
  const createDefaultSettings = async (companyName: string) => {
    try {
      safeLog("Creating default company settings with company name: " + companyName)
      
      const { data, error } = await supabase
        .from('company_settings')
        .insert({
          company_name: companyName,
          max_overtime_hours: 40,
          week_start_day: "monday",
          updated_at: new Date().toISOString()
        })
        .select()
      
      if (error) {
        safeErrorLog("CompanySettings", error, "Failed to create default settings")
        return
      }
      
      if (data && data.length > 0) {
        safeLog("Default company settings created:", data[0])
        toast.success("Default company settings created")
        // Refresh to get the newly created settings
        fetchCompanySettings()
      }
    } catch (error) {
      safeErrorLog("CompanySettings", error, "Exception creating default settings")
    }
  }

  const saveSettings = async (data: CompanyFormValues) => {
    try {
      safeLog("Saving company settings:", data)
      setIsLoading(true)
      
      // First update the company name in the companies table if we have a companyId
      if (companyId) {
        safeLog(`Updating company name to ${data.companyName} in companies table`)
        const { error: companyError } = await supabase
          .from('companies')
          .update({ name: data.companyName })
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
            .update({ name: data.companyName })
            .eq('id', user.id)
            
          if (profileError) {
            safeLog(`Warning: Could not update profile: ${profileError.message}`)
            // Non-blocking - we continue even if this fails
          }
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
        // Insert new settings (shouldn't happen in normal case because we inserted defaults in the migration)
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
