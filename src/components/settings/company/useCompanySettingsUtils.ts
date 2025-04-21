import { CompanyFormValues } from "./companySettingsSchema"
import { CompanySettings } from "@/types"
import { safeLog, safeErrorLog } from "@/utils/logging"

/**
 * Get form default values from company settings
 */
export function getFormDefaultValues(settings: CompanySettings | null): Partial<CompanyFormValues> {
  const defaultValues: Partial<CompanyFormValues> = {
    companyName: "",
    maxOvertimeHours: "",
    weekStartDay: "monday"
  }
  
  try {
    if (!settings) {
      return defaultValues
    }
    
    safeLog("Getting form values from settings", settings)
    
    return {
      companyName: settings.companyName || "",
      maxOvertimeHours: settings.maxOvertimeHours?.toString() || "",
      weekStartDay: settings.weekStartDay || "monday"
    }
  } catch (error) {
    safeErrorLog("CompanySettings", error, "Error preparing form values")
    return defaultValues
  }
}
