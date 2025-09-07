
import { OvertimeStatus } from "@/types/enums";

// Mock data for employee overtime history
export const overtimeHistory = [
  {
    id: "OT-001",
    date: "2025-03-29",
    hours: 4.5,
    reason: "Production deadline",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-28",
  },
  {
    id: "OT-015",
    date: "2025-03-22",
    hours: 3,
    reason: "Inventory count",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-21",
  },
  {
    id: "OT-023",
    date: "2025-03-15",
    hours: 2.5,
    reason: "Equipment maintenance",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-14",
  },
  {
    id: "OT-037",
    date: "2025-03-08",
    hours: 5,
    reason: "Special order processing",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-03-07",
  },
  {
    id: "OT-042",
    date: "2025-03-01",
    hours: 3.5,
    reason: "Month-end reporting",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-28",
  },
  {
    id: "OT-056",
    date: "2025-02-22",
    hours: 2,
    reason: "Training new employees",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-21",
  },
  {
    id: "OT-064",
    date: "2025-02-15",
    hours: 4,
    reason: "System upgrade",
    status: OvertimeStatus.APPROVED,
    approvedBy: "Sarah Williams",
    approvedDate: "2025-02-14",
  },
];
