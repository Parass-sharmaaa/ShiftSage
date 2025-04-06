
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CompanySettingsForm } from "./CompanySettingsForm"
import { useCompanySettings } from "./useCompanySettings"

export function CompanySettingsCard() {
  const { isLoading, defaultValues, saveSettings } = useCompanySettings()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Settings</CardTitle>
        <CardDescription>Configure company information and overtime rules</CardDescription>
      </CardHeader>
      <CardContent>
        <CompanySettingsForm 
          defaultValues={defaultValues}
          isLoading={isLoading}
          onSubmit={saveSettings}
        />
      </CardContent>
    </Card>
  )
}
