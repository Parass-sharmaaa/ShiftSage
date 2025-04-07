
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"
import { safeLog, safeErrorLog } from "@/utils/logging"

export function useCompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  const [error, setError] = useState<string | null>(null)
  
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
          company_name: data.company_name,
          companyName: data.company_name,
          max_overtime_hours: data.max_overtime_hours,
          maxOvertimeHours: data.max_overtime_hours,
          week_start_day: data.week_start_day,
          weekStartDay: data.week_start_day,
          created_at: data.created_at,
          updated_at: data.updated_at
        }
        setSettings(mappedSettings)
      } else {
        // No settings found, this could be first use - let's create default settings
        safeLog("No company settings found, will use defaults")
        await createDefaultSettings()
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
  const createDefaultSettings = async () => {
    try {
      safeLog("Creating default company settings")
      
      const { data, error } = await supabase
        .from('company_settings')
        .insert({
          company_name: "My Company",
          max_overtime_hours: 40,
          week_start_day: "monday"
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
      
      // Check if we have existing settings to update
      const { data: existingSettings, error: checkError } = await supabase
        .from('company_settings')
        .select('id')
        .limit(1)
      
      if (checkError) {
        console.error("Error checking existing settings:", checkError)
        toast.error("Failed to save company settings")
        return
      }
      
      let saveError
      
      if (existingSettings && existingSettings.length > 0) {
        safeLog("Updating existing company settings")
        // Update existing settings
        const { error } = await supabase
          .from('company_settings')
          .update({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay
          })
          .eq('id', existingSettings[0].id)
        
        saveError = error
      } else {
        safeLog("Creating new company settings")
        // Insert new settings (shouldn't happen in normal case because we inserted defaults in the migration)
        const { error } = await supabase
          .from('company_settings')
          .insert({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay
          })
        
        saveError = error
      }
      
      if (saveError) {
        safeErrorLog("CompanySettings", saveError, "Error saving settings")
        toast.error("Failed to save company settings")
      } else {
        toast.success("Company settings saved successfully")
        // Refresh data after save
        fetchCompanySettings()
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
      
      return {
        companyName: settings.company_name || "",
        maxOvertimeHours: settings.max_overtime_hours?.toString() || "",
        weekStartDay: settings.week_start_day || "monday"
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
