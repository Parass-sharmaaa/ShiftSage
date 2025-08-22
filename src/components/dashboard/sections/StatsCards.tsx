import { Clock, ClipboardCheck, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import StatCard from "@/components/dashboard/StatCard"
import { DashboardStats } from "@/types"
import { motion } from "framer-motion"

interface StatsCardsProps {
  loading: boolean
  stats: DashboardStats
}

const StatsCards = ({ loading, stats }: StatsCardsProps) => {
  // ✅ DEBUG: Log when StatsCards receives new props
  console.log("StatsCards: Received new props", {
    loading,
    totalRequests: stats?.totalRequests,
    pendingRequests: stats?.pendingRequests,
    approvedRequests: stats?.approvedRequests,
    statsObject: stats
  });

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div className="relative h-[120px]" key={i}>
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  // Calculate approval rate
  const totalRequests = stats.approvedRequests + stats.rejectedRequests + stats.pendingRequests;
  const approvalRate = totalRequests > 0 
    ? Math.round((stats.approvedRequests / totalRequests) * 100) 
    : 0;

  // Calculate week-over-week change (mocked for now)
  const weekOverWeekChange = -6.1;

  return (
    <motion.div 
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <StatCard 
        title="Total Requests (Month)"
        value={stats.totalRequests}
        icon={<ClipboardCheck className="h-5 w-5" />}
        trend={{
          value: 5.2,
          label: "from last month",
          isPositive: true
        }}
        iconVariant="info"
      />
      
      <StatCard 
        title="Pending Approval"
        value={stats.pendingRequests}
        icon={<AlertTriangle className="h-5 w-5" />}
        trend={{
          value: 4,
          label: "since yesterday",
          isPositive: false
        }}
        iconVariant="warning"
      />
      
      <StatCard 
        title="Approval Rate (Month)"
        value={`${approvalRate}%`}
        icon={<TrendingUp className="h-5 w-5" />}
        trend={{
          value: 0.4,
          label: "since last month",
          isPositive: true
        }}
        iconVariant="success"
      />
      
      <StatCard 
        title="Overtime Hours (Month)"
        value={stats.totalHours.toFixed(1)}
        icon={<Clock className="h-5 w-5" />}
        trend={{
          value: 5.2,
          label: "this month",
          isPositive: true
        }}
        iconVariant="primary"
      />
      
      <StatCard 
        title="Week-on-Week Trend (Hrs)"
        value={`${weekOverWeekChange}%`}
        icon={<TrendingDown className="h-5 w-5" />}
        trend={{
          value: 6.1,
          label: "change",
          isPositive: false
        }}
        iconVariant="danger"
        valueClassName="text-red-500"
      />
    </motion.div>
  );
};

export default StatsCards;
