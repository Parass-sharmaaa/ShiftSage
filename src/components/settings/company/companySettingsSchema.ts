
import { z } from "zod"

export const companySettingsSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  maxOvertimeHours: z.string().min(1, "Max overtime hours is required"),
  weekStartDay: z.string(),
  domains: z.array(z.string()).default([])
})

export type CompanyFormValues = z.infer<typeof companySettingsSchema>
