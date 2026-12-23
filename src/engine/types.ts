export type OperatingCalendar =
  | '365_DAYS'
  | 'EXCEPT_PUBLIC_HOLIDAYS'
  | 'OFF_SUNDAYS_AND_HOLIDAYS';

export type DayStatus =
  | 'WORKING'
  | 'WEEKLY_OFF'
  | 'PLANNED_LEAVE'
  | 'COMP_OFF'
  | 'HOLIDAY_OFF';

export interface Pod {
  id: string;
  name: string;
  leadId: string;
}

export interface Employee {
  id: string;
  name: string;
  role: 'member' | 'pod_lead';
  podId: string;
  preferredWeeklyOffs: number[]; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  leaves: string[]; // YYYY-MM-DD
  compOffs: string[]; // YYYY-MM-DD
  isActive: boolean;
}

export interface BrandProcessConfig {
  processName: string;
  operatingCalendar: OperatingCalendar;
  minStaffing: number;
  dayOfWeekMinStaffing?: Record<number, number>;
}

export interface Brand {
  id: string;
  name: string;
  podId: string;
  processes: BrandProcessConfig[];
}

export interface Assignment {
  id: string;
  employeeId: string;
  brandId: string;
  processName: string; // 'ALL' for single-resource dedicated brands, or specific process name
}

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  name: string;
}

export type ConflictSeverity = 'CRITICAL' | 'WARNING';

export type ConflictType =
  | 'COVERAGE_GAP'
  | 'PREFERENCE_OVERRIDE'
  | 'LEAVE_CONFLICT'
  | 'OVER_ALLOCATED';

export interface Conflict {
  id: string;
  severity: ConflictSeverity;
  type: ConflictType;
  date: string;
  brandId?: string;
  processName?: string;
  employeeId?: string;
  message: string;
  suggestions: string[];
}

export interface BrandProcessCoverage {
  date: string;
  brandId: string;
  processName: string;
  required: number;
  assignedAvailable: number;
  status: 'COVERED' | 'GAP' | 'NOT_REQUIRED';
}

export interface RosterStats {
  totalRequiredSlots: number;
  coveredSlots: number;
  coverageRate: number;
  criticalConflicts: number;
  preferenceOverrides: number;
}

export interface RosterData {
  year: number;
  month: number; // 1-12
  dates: string[];
  entries: Record<string, Record<string, DayStatus>>; // employeeId -> date -> DayStatus
  conflicts: Conflict[];
  coverage: BrandProcessCoverage[];
  stats: RosterStats;
}

export interface RosterInput {
  year: number;
  month: number;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
}
