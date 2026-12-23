import type { Assignment, Brand, Employee, Pod, PublicHoliday } from '../engine/types';

export const INITIAL_PODS: Pod[] = [
  { id: 'pod-1', name: 'Pod Alpha (Skincare & Beauty)', leadId: 'emp-1' },
  { id: 'pod-2', name: 'Pod Beta (Apparel & Lifestyle)', leadId: 'emp-2' },
  { id: 'pod-3', name: 'Pod Gamma (Wellness & Nutrition)', leadId: 'emp-3' },
  { id: 'pod-4', name: 'Pod Delta (Home & Electronics)', leadId: 'emp-4' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  // Pod Leads (4)
  { id: 'emp-1', name: 'Aarav Sharma', role: 'pod_lead', podId: 'pod-1', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-2', name: 'Priya Nair', role: 'pod_lead', podId: 'pod-2', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-3', name: 'Rohan Verma', role: 'pod_lead', podId: 'pod-3', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-4', name: 'Sneha Kulkarni', role: 'pod_lead', podId: 'pod-4', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },

  // Pod 1 Members (7)
  { id: 'emp-5', name: 'Ananya Iyer', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [0], leaves: ['2026-12-14', '2026-12-15'], compOffs: [], isActive: true },
  { id: 'emp-6', name: 'Kabir Mehta', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [1], leaves: [], compOffs: ['2026-12-18'], isActive: true },
  { id: 'emp-7', name: 'Diya Joshi', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-8', name: 'Vikram Singh', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [2], leaves: ['2026-12-22'], compOffs: [], isActive: true },
  { id: 'emp-9', name: 'Meera Reddy', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-10', name: 'Arjun Patel', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [3], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-11', name: 'Neha Gupta', role: 'member', podId: 'pod-1', preferredWeeklyOffs: [0], leaves: ['2026-12-28', '2026-12-29'], compOffs: [], isActive: true },

  // Pod 2 Members (7)
  { id: 'emp-12', name: 'Siddharth Rao', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-13', name: 'Ishita Das', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [4], leaves: ['2026-12-10'], compOffs: [], isActive: true },
  { id: 'emp-14', name: 'Karan Malhotra', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [0], leaves: [], compOffs: ['2026-12-12'], isActive: true },
  { id: 'emp-15', name: 'Pooja Bhat', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [5], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-16', name: 'Aditya Khanna', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [0], leaves: ['2026-12-24'], compOffs: [], isActive: true },
  { id: 'emp-17', name: 'Riya Chatterjee', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [6], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-18', name: 'Nikhil Menon', role: 'member', podId: 'pod-2', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },

  // Pod 3 Members (7)
  { id: 'emp-19', name: 'Tanvi Deshmukh', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [0], leaves: ['2026-12-19'], compOffs: [], isActive: true },
  { id: 'emp-20', name: 'Rahul Saxena', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [1], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-21', name: 'Shreya Kapoor', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-22', name: 'Varun Agarwal', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [2], leaves: [], compOffs: ['2026-12-21'], isActive: true },
  { id: 'emp-23', name: 'Kavya Krishnan', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [0], leaves: ['2026-12-16', '2026-12-17'], compOffs: [], isActive: true },
  { id: 'emp-24', name: 'Manish Tiwari', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [3], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-25', name: 'Aditi Sengupta', role: 'member', podId: 'pod-3', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },

  // Pod 4 Members (7) -> Total 32 employees
  { id: 'emp-26', name: 'Gaurav Bansal', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-27', name: 'Simran Kaur', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [4], leaves: ['2026-12-26'], compOffs: [], isActive: true },
  { id: 'emp-28', name: 'Devansh Joshi', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-29', name: 'Nandini Bose', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [5], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-30', name: 'Harshvardhan Roy', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [0], leaves: ['2026-12-11'], compOffs: [], isActive: true },
  { id: 'emp-31', name: 'Sakshi Jain', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [6], leaves: [], compOffs: [], isActive: true },
  { id: 'emp-32', name: 'Yashwant Kulkarni', role: 'member', podId: 'pod-4', preferredWeeklyOffs: [0], leaves: [], compOffs: [], isActive: true },
];

export const INITIAL_BRANDS: Brand[] = [
  // 12 Single-Resource Brands (~80%)
  {
    id: 'brand-1',
    name: 'GlowAura',
    podId: 'pod-1',
    processes: [
      { processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 },
      { processName: 'ACC', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-2',
    name: 'PureBotanics',
    podId: 'pod-1',
    processes: [
      { processName: 'CS', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
      { processName: 'NDR', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-3',
    name: 'SilkMist',
    podId: 'pod-1',
    processes: [{ processName: 'CS', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 }],
  },
  {
    id: 'brand-4',
    name: 'ThreadCraft',
    podId: 'pod-2',
    processes: [
      { processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 },
      { processName: 'NDR', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-5',
    name: 'DenimVibe',
    podId: 'pod-2',
    processes: [{ processName: 'CS', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 }],
  },
  {
    id: 'brand-6',
    name: 'SoleStride',
    podId: 'pod-2',
    processes: [
      { processName: 'CS', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
      { processName: 'ACC', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-7',
    name: 'VitalRoots',
    podId: 'pod-3',
    processes: [{ processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 }],
  },
  {
    id: 'brand-8',
    name: 'NutriPulse',
    podId: 'pod-3',
    processes: [
      { processName: 'CS', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
      { processName: 'Retention', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-9',
    name: 'ZenSip',
    podId: 'pod-3',
    processes: [{ processName: 'CS', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 }],
  },
  {
    id: 'brand-10',
    name: 'LuminaHome',
    podId: 'pod-4',
    processes: [
      { processName: 'CS', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
      { processName: 'NDR', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-11',
    name: 'VoltGear',
    podId: 'pod-4',
    processes: [{ processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 }],
  },
  {
    id: 'brand-12',
    name: 'CozyNest',
    podId: 'pod-4',
    processes: [{ processName: 'CS', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 }],
  },

  // 3 Multi-Employee Brands (~20%)
  {
    id: 'brand-13',
    name: 'VelvetGlow',
    podId: 'pod-1',
    processes: [
      { processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 },
      { processName: 'ACC', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
      { processName: 'NDR', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-14',
    name: 'UrbanPeak',
    podId: 'pod-2',
    processes: [
      { processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 2 },
      { processName: 'NDR', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
    ],
  },
  {
    id: 'brand-15',
    name: 'PureCraft',
    podId: 'pod-3',
    processes: [
      { processName: 'CS', operatingCalendar: 'EXCEPT_PUBLIC_HOLIDAYS', minStaffing: 1 },
      { processName: 'Retention', operatingCalendar: 'OFF_SUNDAYS_AND_HOLIDAYS', minStaffing: 1 },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  // Single-resource brands (ALL processes handled by 1 dedicated employee)
  { id: 'asg-1', employeeId: 'emp-5', brandId: 'brand-1', processName: 'ALL' },
  { id: 'asg-2', employeeId: 'emp-6', brandId: 'brand-2', processName: 'ALL' },
  { id: 'asg-3', employeeId: 'emp-7', brandId: 'brand-3', processName: 'ALL' },
  { id: 'asg-4', employeeId: 'emp-12', brandId: 'brand-4', processName: 'ALL' },
  { id: 'asg-5', employeeId: 'emp-13', brandId: 'brand-5', processName: 'ALL' },
  { id: 'asg-6', employeeId: 'emp-14', brandId: 'brand-6', processName: 'ALL' },
  { id: 'asg-7', employeeId: 'emp-19', brandId: 'brand-7', processName: 'ALL' },
  { id: 'asg-8', employeeId: 'emp-20', brandId: 'brand-8', processName: 'ALL' },
  { id: 'asg-9', employeeId: 'emp-21', brandId: 'brand-9', processName: 'ALL' },
  { id: 'asg-10', employeeId: 'emp-26', brandId: 'brand-10', processName: 'ALL' },
  { id: 'asg-11', employeeId: 'emp-27', brandId: 'brand-11', processName: 'ALL' },
  { id: 'asg-12', employeeId: 'emp-28', brandId: 'brand-12', processName: 'ALL' },

  // Multi-employee brand: VelvetGlow (separate processes)
  { id: 'asg-13', employeeId: 'emp-8', brandId: 'brand-13', processName: 'CS' },
  { id: 'asg-14', employeeId: 'emp-9', brandId: 'brand-13', processName: 'ACC' },
  { id: 'asg-15', employeeId: 'emp-10', brandId: 'brand-13', processName: 'NDR' },

  // Multi-employee brand: UrbanPeak (overlapping CS with minStaffing 2 + separate NDR)
  { id: 'asg-16', employeeId: 'emp-15', brandId: 'brand-14', processName: 'CS' },
  { id: 'asg-17', employeeId: 'emp-16', brandId: 'brand-14', processName: 'CS' },
  { id: 'asg-18', employeeId: 'emp-17', brandId: 'brand-14', processName: 'NDR' },

  // Multi-employee brand: PureCraft (separate processes)
  { id: 'asg-19', employeeId: 'emp-22', brandId: 'brand-15', processName: 'CS' },
  { id: 'asg-20', employeeId: 'emp-23', brandId: 'brand-15', processName: 'Retention' },
];

export const INITIAL_HOLIDAYS: PublicHoliday[] = [
  { date: '2026-12-25', name: 'Christmas Day' },
];
