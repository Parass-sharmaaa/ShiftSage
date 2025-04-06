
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
  const [isSubmitting, setIsSubmitting] = useState(false)
  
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
              console.log("No company settings found for domain match, will create default settings")
              
              // No settings found, create default settings for this company
              const { error: insertError } = await supabase
                .from('company_settings')
                .insert({
                  company_name: companyByDomain.name,
                  max_overtime_hours: 20,
                  week_start_day: "monday"
                })
                
              if (insertError) {
                console.error("Error creating default settings:", insertError)
                toast.error("Failed to create default company settings")
              } else {
                toast.success("Created default company settings")
                
                // Fetch the newly created settings
                fetchCompanyData()
                return
              }
            }
          } else {
            console.log("No company found for domain:", emailDomain)
          }
        }
      }
      
      // If we didn't find by domain or no user email, get first company
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .limit(1)
        .maybeSingle()
      
      if (companyError) {
        console.error("Error fetching company data:", companyError)
        toast.error(`Failed to load company data: ${companyError.message}`)
      } else if (companyData) {
        console.log("Company data loaded:", companyData)
        setCompany(companyData as Company)
        
        // Get settings for this company
        const { data: settingsData, error: settingsError } = await supabase
          .from('company_settings')
          .select('*')
          .eq('company_name', companyData.name)
          .limit(1)
          .maybeSingle()
        
        if (settingsError) {
          console.error("Error fetching company settings:", settingsError)
          toast.error(`Failed to load company settings: ${settingsError.message}`)
        } else if (settingsData) {
          console.log("Company settings loaded:", settingsData)
          setSettings(settingsData as CompanySettings)
        } else {
          console.log("No company settings found for this company, will create default settings")
          
          // Create default settings
          const { error: insertError } = await supabase
            .from('company_settings')
            .insert({
              company_name: companyData.name,
              max_overtime_hours: 20,
              week_start_day: "monday"
            })
            
          if (insertError) {
            console.error("Error creating default settings:", insertError)
            toast.error("Failed to create default company settings")
          } else {
            toast.success("Created default company settings")
            
            // Fetch the newly created settings
            fetchCompanyData()
          }
        }
      } else {
        console.log("No companies found in the database")
        toast.warning("No companies found. Please create a company first.")
      }
    } catch (error: any) {
      console.error("Error in fetchCompanyData:", error)
      toast.error(error.message || "An error occurred while loading company information")
    } finally {
      setIsLoading(false)
    }
  }

  const saveSettings = async (data: CompanyFormValues) => {
    try {
      console.log("Saving company settings and data:", data)
      setIsSubmitting(true)
      
      if (!company) {
        toast.error("No company found to update settings")
        return
      }
      
      // Update company data first (name and domains)
      const { error: companyError } = await supabase
        .from('companies')
        .update({
          name: data.companyName,
          domains: data.domains || []
        })
        .eq('id', company.id)
      
      if (companyError) {
        console.error("Error updating company:", companyError)
        toast.error(`Failed to update company: ${companyError.message}`)
        return
      }
      
      // Now update company settings
      const { data: existingSettings, error: checkError } = await supabase
        .from('company_settings')
        .select('id')
        .eq('company_name', company.name)
        .maybeSingle()
      
      if (checkError && checkError.code !== 'PGRST116') { // Not found is ok
        console.error("Error checking existing settings:", checkError)
        toast.error(`Failed to check company settings: ${checkError.message}`)
        return
      }
      
      let settingsError: any = null
      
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
        // Insert new settings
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
        toast.error(`Failed to save company settings: ${settingsError.message}`)
        return
      }
      
      toast.success("Company information saved successfully")
      
      // Update local state with new data
      setCompany({
        ...company,
        name: data.companyName,
        domains: data.domains || []
      })
      
      if (settings) {
        setSettings({
          ...settings,
          company_name: data.companyName,
          max_overtime_hours: parseFloat(data.maxOvertimeHours),
          week_start_day: data.weekStartDay
        })
      }
    } catch (error: any) {
      console.error("Error in saveSettings:", error)
      toast.error(error.message || "An error occurred while saving company information")
    } finally {
      setIsSubmitting(false)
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
    } catch (error: any) {
      console.error("Error preparing form values:", error)
      return defaultValues
    }
  }

  return {
    isLoading,
    isSubmitting,
    settings,
    company,
    defaultValues: getFormValues(),
    saveSettings,
    refetch: fetchCompanyData
  }
}
