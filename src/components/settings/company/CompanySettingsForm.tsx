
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
              <FormLabel>Maximum Overtime Hours (per month)</FormLabel>
              <FormControl>
                <Input type="number" {...field} placeholder="Enter maximum overtime hours" />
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

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Saving..." : "Save Company Settings"}
        </Button>
      </form>
    </Form>
  )
}
