
export function SummaryView() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="border rounded-lg p-4">
        <h3 className="font-medium mb-2">Total Hours</h3>
        <p className="text-sm text-muted-foreground">All time</p>
        <p className="text-3xl font-bold mt-2">24.5 hours</p>
      </div>
      
      <div className="border rounded-lg p-4">
        <h3 className="font-medium mb-2">Monthly Average</h3>
        <p className="text-sm text-muted-foreground">Last 3 months</p>
        <p className="text-3xl font-bold mt-2">8.2 hours</p>
      </div>
      
      <div className="border rounded-lg p-4">
        <h3 className="font-medium mb-2">Approval Rate</h3>
        <p className="text-sm text-muted-foreground">Approved/Total</p>
        <p className="text-3xl font-bold mt-2">100%</p>
      </div>
    </div>
  )
}
