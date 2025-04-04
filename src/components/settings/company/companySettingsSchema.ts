
import { z } from "zod"

export const companyFormSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  maxOvertimeHours: z.string().min(1, "Max overtime hours is required"),
  weekStartDay: z.string()
})

export type CompanyFormValues = z.infer<typeof companyFormSchema>
