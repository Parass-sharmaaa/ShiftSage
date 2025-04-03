
import { useState, useEffect } from "react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings as CompanySettingsType } from "@/types"

const companyFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  maxOvertimeHours: z.string().min(1, "Max overtime hours is required"),
  weekStartDay: z.string(),
  defaultDepartment: z.string()
})

type CompanyFormValues = z.infer<typeof companyFormSchema>

export function CompanySettings() {
  const [isLoading, setIsLoading] = useState(false)
  
  // Initialize the form with empty values
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "",
    maxOvertimeHours: "",
    weekStartDay: "monday",
    defaultDepartment: "Production"
  }

  // Initialize the form
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues
  })

  // Fetch existing settings on component mount
  useEffect(() => {
    async function fetchCompanySettings() {
      try {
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
          // Update form with the fetched data
          const settings = data as CompanySettingsType
          form.reset({
            companyName: settings.company_name,
            maxOvertimeHours: settings.max_overtime_hours.toString(),
            weekStartDay: settings.week_start_day,
            defaultDepartment: settings.default_department
          })
        }
      } catch (error) {
        console.error("Error in fetchCompanySettings:", error)
        toast.error("An error occurred while loading settings")
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchCompanySettings()
  }, [form])

  const onSubmit = async (data: CompanyFormValues) => {
    try {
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
        // Update existing settings
        const { error } = await supabase
          .from('company_settings')
          .update({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay,
            default_department: data.defaultDepartment
          })
          .eq('id', existingSettings[0].id)
        
        saveError = error
      } else {
        // Insert new settings (shouldn't happen in normal case because we inserted defaults in the migration)
        const { error } = await supabase
          .from('company_settings')
          .insert({
            company_name: data.companyName,
            max_overtime_hours: parseFloat(data.maxOvertimeHours),
            week_start_day: data.weekStartDay,
            default_department: data.defaultDepartment
          })
        
        saveError = error
      }
      
      if (saveError) {
        console.error("Error saving company settings:", saveError)
        toast.error("Failed to save company settings")
        return
      }
      
      toast.success("Company settings saved successfully")
    } catch (error) {
      console.error("Error in onSubmit:", error)
      toast.error("An error occurred while saving settings")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Settings</CardTitle>
        <CardDescription>Configure company information and overtime rules</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter company name" />
                  </FormControl>
                  <FormDescription>
                    This name will appear in all reports and notifications
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxOvertimeHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Overtime Hours (per week)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder="Enter maximum overtime hours" />
                  </FormControl>
                  <FormDescription>
                    Employees cannot exceed this limit of overtime hours per week
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="weekStartDay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Week Start Day</FormLabel>
                  <FormControl>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2"
                      {...field}
                    >
                      <option value="sunday">Sunday</option>
                      <option value="monday">Monday</option>
                      <option value="saturday">Saturday</option>
                    </select>
                  </FormControl>
                  <FormDescription>
                    The day on which the work week begins for scheduling
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="defaultDepartment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Default Department</FormLabel>
                  <FormControl>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2"
                      {...field}
                    >
                      <option value="Production">Production</option>
                      <option value="Operations">Operations</option>
                      <option value="IT">IT</option>
                      <option value="HR">HR</option>
                      <option value="Finance">Finance</option>
                    </select>
                  </FormControl>
                  <FormDescription>
                    The default department for new employees
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Company Settings"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
