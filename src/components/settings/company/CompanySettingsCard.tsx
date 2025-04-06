
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Loader2 } from "lucide-react";
import { CompanySettingsForm } from "./CompanySettingsForm";
import { useCompanySettings } from "./useCompanySettings";
import ErrorBoundary from "@/components/common/ErrorBoundary";

export function CompanySettingsCard() {
  const { isLoading, isSubmitting, company, defaultValues, saveSettings } = useCompanySettings();
  const { user } = useAuth();
  
  const canEdit = user?.role === 'super_admin' || user?.role === 'app_owner' || user?.role === 'hr';
  
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Company Settings</CardTitle>
          <CardDescription>Loading company settings...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }
  
  if (!company) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Company Found</CardTitle>
          <CardDescription>
            No company information is available
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              No company information could be found. Please contact your administrator
              or check the company settings in the database.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }
  
  if (!canEdit) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Company Settings</CardTitle>
          <CardDescription>
            View your company settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-sm">Company Name</h3>
              <p className="text-lg">{company.name}</p>
            </div>
            
            {company.domains && company.domains.length > 0 && (
              <div>
                <h3 className="font-medium text-sm">Email Domains</h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {company.domains.map((domain) => (
                    <span key={domain} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-sm">
                      {domain}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Alert>
            <AlertDescription>
              You do not have permission to edit company settings. Please contact an administrator.
            </AlertDescription>
          </Alert>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <ErrorBoundary>
      <Card>
        <CardHeader>
          <CardTitle>Company Settings</CardTitle>
          <CardDescription>
            Configure your company settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CompanySettingsForm 
            defaultValues={defaultValues} 
            onSubmit={saveSettings}
            isSubmitting={isSubmitting}
          />
        </CardContent>
      </Card>
    </ErrorBoundary>
  );
}
