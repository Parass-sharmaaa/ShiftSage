
import OvertimeForm from "@/components/overtime/OvertimeForm"

const SubmitRequest = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Submit Overtime Request</h1>
        <p className="text-muted-foreground">
          Fill out the form to request overtime hours
        </p>
      </div>
      
      <OvertimeForm />
    </div>
  )
}

export default SubmitRequest
