import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CompanySettingsForm } from "./CompanySettingsForm"
import { useCompanySettings } from "./useCompanySettings"
import { Spinner } from "@/components/ui/spinner"

export function CompanySettingsCard() {
  const { isLoading, getFormDefaultValues, saveSettings } = useCompanySettings()
  
  return (
    <Card>
      <CardHeader className="text-xl font-semibold mb-1">Company Settings</CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Spinner className="h-8 w-8" />
            <span className="ml-2 text-muted-foreground">Loading settings...</span>
          </div>
        ) : (
          <CompanySettingsForm 
            defaultValues={getFormDefaultValues()}
            isLoading={isLoading}
            onSubmit={saveSettings}
          />
        )}
      </CardContent>
    </Card>
  )
}
