
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"

export function useCompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  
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
      console.log("Fetching company settings")
      setIsLoading(true)
      const { data, error } = await supabase
        .from('company_settings')
        .select('*')
        .limit(1)
        .single()
      
      if (error) {
        console.error("Error fetching company settings:", error)
        toast.error("Failed to load company settings")
        return
      }
      
      if (data) {
        console.log("Company settings loaded:", data)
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
      }
    } catch (error) {
      console.error("Error in fetchCompanySettings:", error)
      toast.error("An error occurred while loading settings")
    } finally {
      setIsLoading(false)
    }
  }

  const saveSettings = async (data: CompanyFormValues) => {
    try {
      console.log("Saving company settings:", data)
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
        console.log("Updating existing company settings")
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
        console.log("Creating new company settings")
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
        console.error("Error saving company settings:", saveError)
        toast.error("Failed to save company settings")
      } else {
        toast.success("Company settings saved successfully")
        // Refresh data after save
        fetchCompanySettings()
      }
    } catch (error) {
      console.error("Error in saveSettings:", error)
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
        companyName: settings.company_name,
        maxOvertimeHours: settings.max_overtime_hours?.toString() || "",
        weekStartDay: settings.week_start_day || "monday"
      }
    } catch (error) {
      console.error("Error preparing form values:", error)
      return defaultValues
    }
  }

  return {
    isLoading,
    settings,
    defaultValues: getFormValues(),
    saveSettings
  }
}
