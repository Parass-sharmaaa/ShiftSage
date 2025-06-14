import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { zodResolver } from "@hookform/resolvers/zod"
import { CompanyFormValues, companyFormSchema } from "./companySettingsSchema"
import { useEffect, useRef } from "react"

interface CompanySettingsFormProps {
  defaultValues: Partial<CompanyFormValues>
  isLoading: boolean
  onSubmit: (data: CompanyFormValues) => Promise<void>
}

export function CompanySettingsForm({ defaultValues, isLoading, onSubmit }: CompanySettingsFormProps) {
  // Track if the form has been initialized with default values
  const isInitialized = useRef(false);
  
  // Initialize the form with proper type coercion for number fields
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues,
    mode: 'onChange' // Validate on change instead of on submit to provide immediate feedback
  })
  
  // Only reset the form when defaultValues change and form hasn't been initialized yet
  useEffect(() => {
    if (defaultValues && typeof defaultValues === 'object' && 
        Object.keys(defaultValues).length > 0 && !isInitialized.current) {
      form.reset(defaultValues);
      isInitialized.current = true;
    }
  }, [defaultValues, form]);
  
  // Handle form submission
  const onFormSubmit = async (data: CompanyFormValues) => {
    await onSubmit(data);
    // Don't reset isInitialized after submit to prevent form from clearing
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="companyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter company name" 
                  {...field}
                  value={field.value || ''}
                />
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
              <FormLabel>Maximum Overtime Hours (per month)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  placeholder="Enter maximum overtime hours" 
                  {...field}
                  value={field.value || ''}
                />
              </FormControl>
              <FormDescription>
                Employees cannot exceed this limit of overtime hours per month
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
                  value={field.value || 'monday'}
                >
                  <option value="sunday">Sunday</option>
                  <option value="monday">Monday</option>
                  <option value="tuesday">Tuesday</option>
                  <option value="wednesday">Wednesday</option>
                  <option value="thursday">Thursday</option>
                  <option value="friday">Friday</option>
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

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Company Settings"}
        </Button>
      </form>
    </Form>
  )
}
