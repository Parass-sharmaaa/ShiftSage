
import { PieLabelRenderProps } from "recharts"

interface PieChartCenterLabelProps {
  viewBox?: PieLabelRenderProps['viewBox']
  totalApprovedRequests: number
}

const PieChartCenterLabel = ({ 
  viewBox, 
  totalApprovedRequests 
}: PieChartCenterLabelProps) => {
  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
    return (
      <text
        x={viewBox.cx}
        y={viewBox.cy}
        textAnchor="middle"
        dominantBaseline="middle"
      >
        <tspan
          x={viewBox.cx}
          y={viewBox.cy}
          className="fill-foreground text-3xl font-bold"
        >
          {totalApprovedRequests}
        </tspan>
        <tspan
          x={viewBox.cx}
          y={(viewBox.cy || 0) + 24}
          className="fill-muted-foreground text-sm"
        >
          Approved Requests
        </tspan>
      </text>
    );
  }
  return null;
}

export default PieChartCenterLabel
