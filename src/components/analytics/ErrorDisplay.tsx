
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

interface ErrorDisplayProps {
  message: string
}

const ErrorDisplay = ({ message }: ErrorDisplayProps) => {
  return (
    <Alert variant="destructive">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription>
        {message}. Please try refreshing the page.
      </AlertDescription>
    </Alert>
  )
}

export default ErrorDisplay
