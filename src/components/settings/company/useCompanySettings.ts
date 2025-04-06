
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings, Company } from "@/types"
import { CompanyFormValues } from "./companySettingsSchema"
import { useAuth } from "@/contexts/AuthContext"

export function useCompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  const [settings, setSettings] = useState<CompanySettings | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const { user } = useAuth()
  
  // Default values for the form
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "",
    maxOvertimeHours: "",
    weekStartDay: "monday",
    domains: []
  }

  // Fetch existing settings on hook mount
  useEffect(() => {
    fetchCompanyData()
  }, [user])

  async function fetchCompanyData() {
    try {
      console.log("Fetching company settings and company data")
      setIsLoading(true)
      
      let companyQuery = supabase.from('companies').select('*')
      
      // If we have a user email, try to match by domain
      if (user?.email) {
        const emailDomain = user.email.split('@')[1]
        console.log("User email domain:", emailDomain)
        
        if (emailDomain) {
          // First try to find company by matching domain
          const { data: companyByDomain, error: domainError } = await supabase
            .from('companies')
            .select('*')
            .contains('domains', [emailDomain])
            .limit(1)
            .maybeSingle()
          
          if (!domainError && companyByDomain) {
            console.log("Found company by domain:", companyByDomain)
            setCompany(companyByDomain as Company)
            
            // Once we have company, get its settings
            const { data: settingsData, error: settingsError } = await supabase
              .from('company_settings')
              .select('*')
              .eq('company_name', companyByDomain.name)
              .limit(1)
              .maybeSingle()
            
            if (!settingsError && settingsData) {
              console.log("Company settings loaded:", settingsData)
              setSettings(settingsData as CompanySettings)
              return
            } else {
              console.log("No company settings found for domain match, will use default")
            }
          } else {
            console.log("No company found for domain:", emailDomain)
          }
        }
      }
      
      // If we didn't find by domain or no user email, get first company
      const { data: companyData, error: companyError } = await companyQuery
        .limit(1)
        .maybeSingle()
      
      if (companyError) {
        console.error("Error fetching company data:", companyError)
        toast.error("Failed to load company data")
      } else if (companyData) {
        console.log("Company data loaded:", companyData)
        setCompany(companyData as Company)
        
        // Get settings for this company
        const { data: settingsData, error: settingsError } = await supabase
          .from('company_settings')
          .select('*')
          .limit(1)
          .maybeSingle()
        
        if (settingsError) {
          console.error("Error fetching company settings:", settingsError)
          toast.error("Failed to load company settings")
        } else if (settingsData) {
          console.log("Company settings loaded:", settingsData)
          setSettings(settingsData as CompanySettings)
        }
      }
    } catch (error) {
      console.error("Error in fetchCompanyData:", error)
      toast.error("An error occurred while loading company information")
    } finally {
      setIsLoading(false)
    }
  }

  const saveSettings = async (data: CompanyFormValues) => {
    try {
      console.log("Saving company settings and data:", data)
      setIsLoading(true)
      
      // Check if we have existing settings to update
      const { data: existingSettings, error: checkSettingsError } = await supabase
        .from('company_settings')
        .select('id')
        .limit(1)
        .maybeSingle()
      
      if (checkSettingsError) {
        console.error("Error checking existing settings:", checkSettingsError)
        toast.error("Failed to save company settings")
        return
      }
      
      let settingsError
      
      if (existingSettings) {
        console.log("Updating existing company settings")
        // Update existing settings
        const { error } = await supabase
          .from('company_settings')
          .update({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay
          })
          .eq('id', existingSettings.id)
        
        settingsError = error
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
        
        settingsError = error
      }
      
      if (settingsError) {
        console.error("Error saving company settings:", settingsError)
        toast.error("Failed to save company settings")
        return
      }
      
      // Check if we have existing company data to update
      const { data: existingCompany, error: checkCompanyError } = await supabase
        .from('companies')
        .select('id')
        .limit(1)
        .maybeSingle()
      
      if (checkCompanyError) {
        console.error("Error checking existing company:", checkCompanyError)
        toast.error("Failed to save company data")
        return
      }
      
      let companyError
      
      if (existingCompany) {
        console.log("Updating existing company data")
        // Update existing company
        const { error } = await supabase
          .from('companies')
          .update({
            name: data.companyName,
            domains: data.domains || []
          })
          .eq('id', existingCompany.id)
        
        companyError = error
      } else {
        console.log("Creating new company record")
        // Insert new company record
        const { error } = await supabase
          .from('companies')
          .insert({
            name: data.companyName,
            domains: data.domains || [],
            contact_email: 'admin@example.com' // Required field
          })
        
        companyError = error
      }
      
      if (companyError) {
        console.error("Error saving company data:", companyError)
        toast.error("Failed to save company data")
        return
      }
      
      toast.success("Company information saved successfully")
      // Refresh data after save
      fetchCompanyData()
    } catch (error) {
      console.error("Error in saveSettings:", error)
      toast.error("An error occurred while saving company information")
    } finally {
      setIsLoading(false)
    }
  }

  // Prepare form values from settings
  const getFormValues = (): Partial<CompanyFormValues> => {
    try {
      if (!settings && !company) return defaultValues
      
      return {
        companyName: settings?.company_name || company?.name || defaultValues.companyName,
        maxOvertimeHours: settings ? settings.max_overtime_hours.toString() : defaultValues.maxOvertimeHours,
        weekStartDay: settings?.week_start_day || defaultValues.weekStartDay,
        domains: company?.domains || defaultValues.domains || []
      }
    } catch (error) {
      console.error("Error preparing form values:", error)
      return defaultValues
    }
  }

  return {
    isLoading,
    settings,
    company,
    defaultValues: getFormValues(),
    saveSettings
  }
}
