
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { CompanyFormValues, companyFormSchema } from "./companySettingsSchema"
import { useState } from "react"
import { Plus, X } from "lucide-react"
import { isValidDomain } from "@/components/companies/form/domainUtils"
import { Badge } from "@/components/ui/badge"

interface CompanySettingsFormProps {
  defaultValues: Partial<CompanyFormValues>
  isLoading: boolean
  onSubmit: (data: CompanyFormValues) => Promise<void>
}

export function CompanySettingsForm({ defaultValues, isLoading, onSubmit }: CompanySettingsFormProps) {
  // Initialize the form
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues
  })
  
  const [newDomain, setNewDomain] = useState("")
  
  // Get current domains from form
  const domains = form.watch("domains") || []
  
  const handleAddDomain = () => {
    if (!newDomain.trim()) return
    
    // Validate domain format
    if (!isValidDomain(newDomain)) {
      form.setError("domains", { 
        type: "manual", 
        message: "Please enter a valid domain (e.g., example.com)" 
      })
      return
    }
    
    // Add domain if it doesn't already exist
    if (!domains.includes(newDomain)) {
      form.setValue("domains", [...domains, newDomain])
      setNewDomain("")
    } else {
      form.setError("domains", { 
        type: "manual", 
        message: "This domain has already been added" 
      })
    }
  }
  
  const handleRemoveDomain = (domain: string) => {
    form.setValue("domains", domains.filter(d => d !== domain))
  }

  return (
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
          name="domains"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company Domains</FormLabel>
              <div className="flex gap-2">
                <Input 
                  placeholder="example.com"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDomain();
                    }
                  }}
                />
                <Button 
                  type="button" 
                  onClick={handleAddDomain}
                  size="icon"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-2">
                {domains.map(domain => (
                  <Badge key={domain} variant="outline" className="py-1 px-2">
                    {domain}
                    <button 
                      type="button" 
                      onClick={() => handleRemoveDomain(domain)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
                {domains.length === 0 && (
                  <p className="text-xs text-muted-foreground italic">No domains added</p>
                )}
              </div>
              
              <FormDescription>
                Only email addresses from these domains will be allowed to join this company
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
  )
}
