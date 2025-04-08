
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
      console.log("DEBUG: No settings found, returning default values")
      return defaultValues
    }
    
    console.log("DEBUG: Getting form values from settings:", settings)
    safeLog("Getting form values from settings", settings)
    
    return {
      companyName: settings.companyName || "",
      maxOvertimeHours: settings.maxOvertimeHours?.toString() || "",
      weekStartDay: settings.weekStartDay || "monday"
    }
  } catch (error) {
    console.error("DEBUG: Error preparing form values:", error)
    safeErrorLog("CompanySettings", error, "Error preparing form values")
    return defaultValues
  }
}
