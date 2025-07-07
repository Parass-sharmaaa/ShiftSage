import DepartmentTrendlineChart from '@/components/analytics/DepartmentTrendlineChart';
import DailyOvertimeDepartmentTable from '@/components/reports/DailyOvertimeDepartmentTable';
import { OvertimeRequest } from '@/types';

interface DailyOvertimeReportProps {
  exportMode?: boolean;
  startDate?: Date;
  endDate?: Date;
  overtimeRequests: OvertimeRequest[];
  loading?: boolean;
}

const DailyOvertimeReport = ({ exportMode = false, startDate, endDate, overtimeRequests, loading = false }: DailyOvertimeReportProps) => {
  // Use the same UI for both export and on-screen rendering
  const reportContent = (
    <>
      <DepartmentTrendlineChart
        requests={overtimeRequests}
        title="Department Overtime Distribution"
        isLoading={loading}
      />
      <div className="mt-8">
        <DailyOvertimeDepartmentTable
          overtimeRequests={overtimeRequests}
          startDate={startDate}
          endDate={endDate}
          isLoading={loading}
        />
        </div>
      </>
  );

  if (exportMode) {
    return (
      <div id="daily-overtime-report-gen" className="space-y-6 p-4 bg-white">
        {reportContent}
      </div>
    );
  } else {
    return (
      <div className="space-y-6" id="daily-overtime-report-view">
        {reportContent}
      </div>
    );
  }
}

export default DailyOvertimeReport
