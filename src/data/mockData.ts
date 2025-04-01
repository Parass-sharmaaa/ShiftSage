
// Mock overtime requests data
export const overtimeRequests = [
  {
    id: 'OT-001',
    employee: 'Alex Johnson',
    department: 'Assembly',
    date: '2025-03-29',
    hours: 4.5,
    reason: 'Production deadline',
    status: 'pending'
  },
  {
    id: 'OT-002',
    employee: 'Maria Garcia',
    department: 'Packaging',
    date: '2025-03-29',
    hours: 3,
    reason: 'Staff shortage',
    status: 'approved'
  },
  {
    id: 'OT-003',
    employee: 'David Kim',
    department: 'Logistics',
    date: '2025-03-28',
    hours: 2.5,
    reason: 'Urgent shipment',
    status: 'approved'
  },
  {
    id: 'OT-004',
    employee: 'Sarah Williams',
    department: 'Quality',
    date: '2025-03-28',
    hours: 3,
    reason: 'End of month inspection',
    status: 'rejected'
  },
  {
    id: 'OT-005',
    employee: 'Michael Chen',
    department: 'Production',
    date: '2025-03-27',
    hours: 2,
    reason: 'Equipment maintenance',
    status: 'approved'
  },
  {
    id: 'OT-006',
    employee: 'Jessica Lee',
    department: 'Research',
    date: '2025-03-27',
    hours: 4,
    reason: 'Critical experiment',
    status: 'pending'
  }
];

// Mock users data
export const mockUsers = [
  {
    id: '1',
    name: 'John Employee',
    email: 'john@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Assembler',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '2',
    name: 'Mary Manager',
    email: 'mary@example.com',
    role: 'manager',
    department: 'Production',
    shift: 'Morning',
    position: 'Line Manager',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '3',
    name: 'Steve Senior',
    email: 'steve@example.com',
    role: 'senior_management',
    department: 'Operations',
    shift: 'Day',
    position: 'Operations Director',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '4',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'administrator',
    department: 'IT',
    shift: 'Day',
    position: 'System Administrator',
    status: 'Active',
    residency: 'Non-resident'
  },
  {
    id: '5',
    name: 'Sarah Smith',
    email: 'sarah@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Quality Control',
    status: 'On Leave',
    residency: 'Resident'
  },
  {
    id: '6',
    name: 'Carlos Rodriguez',
    email: 'carlos@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Evening',
    position: 'Machine Operator',
    status: 'Active',
    residency: 'Resident'
  },
  {
    id: '7',
    name: 'Emma Johnson',
    email: 'emma@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Logistics Coordinator',
    status: 'Active',
    residency: 'Resident'
  },
];

export const departments = [
  'Production',
  'Operations',
  'IT',
  'HR',
  'Finance',
  'Logistics',
  'Customer Service',
  'Warehouse',
  'Assembly',
  'Packaging',
  'Quality',
  'Research'
];

export const shifts = [
  'Morning',
  'Evening',
  'Night',
  'Day'
];

export const overtimeTabs = [
  { id: "all", label: "All Requests" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" }
];
