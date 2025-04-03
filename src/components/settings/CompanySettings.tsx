
import { useState } from "react"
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

const companyFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  maxOvertimeHours: z.string().min(1, "Max overtime hours is required"),
  weekStartDay: z.string(),
  defaultDepartment: z.string()
})

type CompanyFormValues = z.infer<typeof companyFormSchema>

export function CompanySettings() {
  // Default values for the form
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "ShiftSage Inc.",
    maxOvertimeHours: "20",
    weekStartDay: "monday",
    defaultDepartment: "Production"
  }

  // Initialize the form
  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues
  })

  const onSubmit = (data: CompanyFormValues) => {
    console.log("Company settings saved:", data)
    toast.success("Company settings saved successfully")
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

            <Button type="submit">Save Company Settings</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
