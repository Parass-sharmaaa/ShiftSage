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
import { useEffect } from "react"
import { extractSafeFieldProps } from "@/utils/dom-prop-validator"

interface CompanySettingsFormProps {
  defaultValues: Partial<CompanyFormValues>
  isLoading: boolean
  onSubmit: (data: CompanyFormValues) => Promise<void>
}

export function CompanySettingsForm({ defaultValues, isLoading, onSubmit }: CompanySettingsFormProps) {
  // Initialize the form with proper type coercion for number fields
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues,
    mode: 'onChange' // Validate on change instead of on submit to provide immediate feedback
  })
  
  // Only reset the form when defaultValues change and are different from current values
  useEffect(() => {
    if (defaultValues && typeof defaultValues === 'object' && Object.keys(defaultValues).length > 0) {
      const currentValues = form.getValues();
      // Only reset if values are different to avoid losing user input
      if (JSON.stringify(currentValues) !== JSON.stringify(defaultValues)) {
        form.reset(defaultValues);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]); // Run when defaultValues change but use the comparison to prevent unnecessary resets

  // Extract only the necessary form props to avoid DOM warnings
  const { handleSubmit } = form;
  
  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="companyName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input 
                  value={field.value?.toString() || ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                  placeholder="Enter company name" 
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
                  value={field.value || ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                  placeholder="Enter maximum overtime hours" 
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
                  value={field.value || ''}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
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
