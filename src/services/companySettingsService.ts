
import { supabase } from "@/integrations/supabase/client"
import { CompanySettings } from "@/types"
import { CompanyFormValues } from "@/components/settings/company/companySettingsSchema"
import { safeLog, safeErrorLog } from "@/utils/logging"

/**
 * Fetch company information by ID
 */
export async function fetchCompanyById(companyId: string) {
  console.log("DEBUG: Using company ID for settings:", companyId);
  
  const { data, error } = await supabase
    .from('companies')
    .select('name, id')
    .eq('id', companyId)
    .maybeSingle();
  
  console.log("DEBUG: Company data query result:", { data, error });
    
  if (error) {
    console.error("Error fetching company info:", error);
    safeLog(`Error fetching company: ${error.message}`);
    throw new Error(`Failed to load company information: ${error.message}`);
  } 
  
  if (!data) {
    console.error("DEBUG: No company found with ID", companyId);
    safeLog("No company data found for the given ID");
    throw new Error(`No company found with ID ${companyId}`);
  }
  
  return data;
}

/**
 * Fetch company settings by company name
 */
export async function fetchCompanySettingsByName(companyName: string): Promise<CompanySettings | null> {
  const { data, error } = await supabase
    .from('company_settings')
    .select('*')
    .eq('company_name', companyName)
    .limit(1)
    .maybeSingle();
  
  console.log("DEBUG: Company settings query result:", { data, error });
  
  if (error) {
    console.error("Error fetching company settings:", error);
    safeLog(`Supabase error code: ${error.code}, message: ${error.message}`);
    throw new Error(`Failed to load settings: ${error.message}`);
  }
  
  if (!data) {
    console.error("DEBUG: No company settings found in database");
    safeLog("No company settings found in database");
    return null;
  }
  
  console.log("DEBUG: Loaded company settings:", data);
  safeLog("Company settings loaded:", data);
  
  const mappedSettings: CompanySettings = {
    id: data.id,
    company_name: companyName,
    companyName: companyName,
    max_overtime_hours: data.max_overtime_hours,
    maxOvertimeHours: data.max_overtime_hours,
    week_start_day: data.week_start_day,
    weekStartDay: data.week_start_day,
    created_at: data.created_at,
    updated_at: data.updated_at
  };
  
  console.log("DEBUG: Mapped settings:", mappedSettings);
  safeLog("Mapped settings:", mappedSettings);
  
  return mappedSettings;
}

/**
 * Fetch user profile with company ID
 */
export async function fetchUserCompanyId(userId: string) {
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('company_id, companies:company_id(*)')
    .eq('id', userId)
    .single();
  
  console.log("DEBUG: Profile query result:", { profileData, profileError });
  
  if (profileError || !profileData) {
    console.error("DEBUG: Error fetching profile or no profile found", profileError);
    throw new Error("No company association found for your account");
  }
  
  if (!profileData.company_id) {
    console.error("DEBUG: No company_id in profile", profileData);
    throw new Error("No company ID found in your profile");
  }
  
  const companyId = profileData.company_id;
  
  let companyName: string | null = null;
  if (profileData.companies && 
      typeof profileData.companies === 'object' && 
      !Array.isArray(profileData.companies) && 
      profileData.companies !== null) {
    companyName = (profileData.companies as { name?: string }).name || null;
  }
  
  console.log("DEBUG: Found company ID from profiles table:", companyId, "with name:", companyName);
  
  return { companyId, companyName };
}

/**
 * Update company name
 */
export async function updateCompanyName(companyId: string, companyName: string) {
  console.log(`DEBUG: Updating company name to ${companyName} in companies table for ID ${companyId}`);
  safeLog(`Updating company name to ${companyName} in companies table`);
  
  const { error } = await supabase
    .from('companies')
    .update({ 
      name: companyName,
      updated_at: new Date().toISOString()
    })
    .eq('id', companyId);
  
  if (error) {
    console.error("DEBUG: Error updating company name:", error);
    safeErrorLog("CompanySettings", error, "Error updating company name");
    throw new Error("Failed to update company name");
  }
}

/**
 * Update user profile with company name
 */
export async function updateUserProfile(userId: string, companyName: string, companyId: string | null) {
  console.log(`DEBUG: Updating profile for user ${userId} with company name ${companyName}`);
  safeLog(`Updating company name in user profile for user ${userId}`);
  
  const { data: profileData, error: profileQueryError } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', userId)
    .single();
    
  console.log("DEBUG: Profile check result:", { profileData, profileQueryError });
  
  if (!profileQueryError && profileData) {
    if (!profileData.company_id && companyId) {
      console.log(`DEBUG: Profile exists but no company_id, updating with ${companyId}`);
      
      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({ 
          name: companyName,
          company_id: companyId,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);
        
      if (profileUpdateError) {
        console.error("DEBUG: Error updating profile:", profileUpdateError);
        safeLog(`Warning: Could not update profile: ${profileUpdateError.message}`);
      } else {
        console.log("DEBUG: Successfully updated profile with company_id");
      }
    } else {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          name: companyName,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);
        
      if (profileError) {
        console.error("DEBUG: Error updating profile:", profileError);
        safeLog(`Warning: Could not update profile: ${profileError.message}`);
      }
    }
  }
}

/**
 * Save company settings
 */
export async function saveCompanySettings(companyName: string, maxOvertimeHours: number | string, weekStartDay: string) {
  const { data: existingSettings, error: checkError } = await supabase
    .from('company_settings')
    .select('id')
    .limit(1)
    .maybeSingle();
  
  console.log("DEBUG: Existing settings check:", { existingSettings, checkError });
  
  if (checkError) {
    console.error("DEBUG: Error checking existing settings:", checkError);
    throw new Error("Failed to save company settings");
  }
  
  const now = new Date().toISOString();
  const overtimeHours = typeof maxOvertimeHours === 'string' ? parseFloat(maxOvertimeHours) : maxOvertimeHours;
  
  if (existingSettings && existingSettings.id) {
    console.log("DEBUG: Updating existing company settings with ID:", existingSettings.id);
    safeLog("Updating existing company settings");
    const { error } = await supabase
      .from('company_settings')
      .update({
        company_name: companyName,
        max_overtime_hours: overtimeHours,
        week_start_day: weekStartDay,
        updated_at: now
      })
      .eq('id', existingSettings.id);
    
    console.log("DEBUG: Update company settings result:", { error });
    if (error) throw error;
  } else {
    console.log("DEBUG: Creating new company settings");
    safeLog("Creating new company settings");
    const { error } = await supabase
      .from('company_settings')
      .insert({
        company_name: companyName,
        max_overtime_hours: overtimeHours,
        week_start_day: weekStartDay,
        updated_at: now
      });
    
    console.log("DEBUG: Insert company settings result:", { error });
    if (error) throw error;
  }
}
