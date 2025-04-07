import { DashboardStats } from "@/types"

export function getMockDashboardStats(): DashboardStats {
  // Mock data for dashboard statistics
  return {
    totalRequests: 342,
    pendingRequests: 23,
    approvedRequests: 319,
    rejectedRequests: 5,
    totalHours: 1234.5,
    approvedHours: 126,
    totalHoursTrend: 8.5, // Use a valid property instead of approvedHoursTrend
  }
}
