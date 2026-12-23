import type {
  Assignment,
  BrandProcessConfig,
  BrandProcessCoverage,
  Conflict,
  DayStatus,
  Employee,
  RosterData,
  RosterInput,
} from './types';

export function getDatesInMonth(year: number, month: number): string[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  const dates: string[] = [];
  const mm = String(month).padStart(2, '0');
  for (let d = 1; d <= daysInMonth; d++) {
    const dd = String(d).padStart(2, '0');
    dates.push(`${year}-${mm}-${dd}`);
  }
  return dates;
}

export function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function isProcessOperatingOnDate(
  proc: BrandProcessConfig,
  dateStr: string,
  holidaySet: Set<string>
): boolean {
  const dow = getDayOfWeek(dateStr);
  const isHoliday = holidaySet.has(dateStr);
  const isSunday = dow === 0;

  switch (proc.operatingCalendar) {
    case '365_DAYS':
      return true;
    case 'EXCEPT_PUBLIC_HOLIDAYS':
      return !isHoliday;
    case 'OFF_SUNDAYS_AND_HOLIDAYS':
      return !isSunday && !isHoliday;
    default:
      return true;
  }
}

export function getRequiredStaffing(
  proc: BrandProcessConfig,
  dateStr: string,
  holidaySet: Set<string>
): number {
  if (!isProcessOperatingOnDate(proc, dateStr, holidaySet)) {
    return 0;
  }
  const dow = getDayOfWeek(dateStr);
  if (proc.dayOfWeekMinStaffing && proc.dayOfWeekMinStaffing[dow] !== undefined) {
    return proc.dayOfWeekMinStaffing[dow];
  }
  return proc.minStaffing;
}

export function getAssignedEmployeesForProcess(
  brandId: string,
  processName: string,
  assignments: Assignment[],
  employeeMap: Map<string, Employee>
): Employee[] {
  const matchedIds = new Set<string>();
  for (const a of assignments) {
    if (a.brandId === brandId && (a.processName === 'ALL' || a.processName === processName)) {
      const emp = employeeMap.get(a.employeeId);
      if (emp && emp.isActive) {
        matchedIds.add(emp.id);
      }
    }
  }
  return Array.from(matchedIds)
    .map((id) => employeeMap.get(id)!)
    .filter(Boolean);
}

export function generateMonthlyRoster(input: RosterInput): RosterData {
  const { year, month, employees, brands, assignments, publicHolidays } = input;
  const dates = getDatesInMonth(year, month);
  const holidaySet = new Set(publicHolidays.map((h) => h.date));
  const activeEmployees = employees.filter((e) => e.isActive);
  const employeeMap = new Map(activeEmployees.map((e) => [e.id, e]));

  const entries: Record<string, Record<string, DayStatus>> = {};

  // Step 1: Initialize each employee's baseline schedule from mandatory leaves/comp-offs and preferred weekly offs
  for (const emp of activeEmployees) {
    entries[emp.id] = {};
    const leaveSet = new Set(emp.leaves);
    const compOffSet = new Set(emp.compOffs);
    const prefOffSet = new Set(emp.preferredWeeklyOffs);

    for (const date of dates) {
      const dow = getDayOfWeek(date);
      if (leaveSet.has(date)) {
        entries[emp.id][date] = 'PLANNED_LEAVE';
      } else if (compOffSet.has(date)) {
        entries[emp.id][date] = 'COMP_OFF';
      } else if (prefOffSet.has(dow)) {
        entries[emp.id][date] = 'WEEKLY_OFF';
      } else {
        entries[emp.id][date] = 'WORKING';
      }
    }
  }

  // Step 2: Check mandatory client coverage; override preferred weekly offs if needed to meet minStaffing
  for (const date of dates) {
    for (const brand of brands) {
      for (const proc of brand.processes) {
        const required = getRequiredStaffing(proc, date, holidaySet);
        if (required <= 0) continue;

        const assigned = getAssignedEmployeesForProcess(
          brand.id,
          proc.processName,
          assignments,
          employeeMap
        );

        let workingCount = assigned.filter(
          (emp) => entries[emp.id]?.[date] === 'WORKING'
        ).length;

        if (workingCount < required) {
          // Try to pull in assigned employees who are only on WEEKLY_OFF (soft preference)
          for (const emp of assigned) {
            if (workingCount >= required) break;
            if (entries[emp.id]?.[date] === 'WEEKLY_OFF') {
              entries[emp.id][date] = 'WORKING';
              workingCount++;
            }
          }
        }
      }
    }
  }

  // Step 3: If an employee's assigned brands/processes ALL have 0 required staffing on a public holiday,
  // mark their status as HOLIDAY_OFF (unless they are already on leave/comp-off/weekly-off).
  for (const emp of activeEmployees) {
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
    if (empAssignments.length === 0) continue;

    for (const date of dates) {
      if (!holidaySet.has(date)) continue;
      if (entries[emp.id][date] !== 'WORKING') continue;

      let anyRequired = false;
      for (const a of empAssignments) {
        const brand = brands.find((b) => b.id === a.brandId);
        if (!brand) continue;
        for (const proc of brand.processes) {
          if (a.processName === 'ALL' || a.processName === proc.processName) {
            if (getRequiredStaffing(proc, date, holidaySet) > 0) {
              anyRequired = true;
              break;
            }
          }
        }
        if (anyRequired) break;
      }

      if (!anyRequired) {
        entries[emp.id][date] = 'HOLIDAY_OFF';
      }
    }
  }

  return validateRoster(input, entries, dates);
}

export function validateRoster(
  input: RosterInput,
  entries: Record<string, Record<string, DayStatus>>,
  datesOverride?: string[]
): RosterData {
  const { year, month, employees, brands, assignments, publicHolidays } = input;
  const dates = datesOverride ?? getDatesInMonth(year, month);
  const holidaySet = new Set(publicHolidays.map((h) => h.date));
  const activeEmployees = employees.filter((e) => e.isActive);
  const employeeMap = new Map(activeEmployees.map((e) => [e.id, e]));

  const conflicts: Conflict[] = [];
  const coverage: BrandProcessCoverage[] = [];

  let totalRequiredSlots = 0;
  let coveredSlots = 0;
  let criticalConflicts = 0;
  let preferenceOverrides = 0;

  // 1. Validate brand-process coverage for every day
  for (const date of dates) {
    for (const brand of brands) {
      for (const proc of brand.processes) {
        const required = getRequiredStaffing(proc, date, holidaySet);
        const assigned = getAssignedEmployeesForProcess(
          brand.id,
          proc.processName,
          assignments,
          employeeMap
        );

        if (required === 0) {
          coverage.push({
            date,
            brandId: brand.id,
            processName: proc.processName,
            required: 0,
            assignedAvailable: 0,
            status: 'NOT_REQUIRED',
          });
          continue;
        }

        totalRequiredSlots += required;
        const workingEmployees = assigned.filter(
          (emp) => entries[emp.id]?.[date] === 'WORKING'
        );
        const assignedAvailable = workingEmployees.length;
        coveredSlots += Math.min(assignedAvailable, required);

        if (assignedAvailable >= required) {
          coverage.push({
            date,
            brandId: brand.id,
            processName: proc.processName,
            required,
            assignedAvailable,
            status: 'COVERED',
          });
        } else {
          coverage.push({
            date,
            brandId: brand.id,
            processName: proc.processName,
            required,
            assignedAvailable,
            status: 'GAP',
          });

          criticalConflicts++;
          const unavailableReasons = assigned
            .filter((emp) => entries[emp.id]?.[date] !== 'WORKING')
            .map((emp) => `${emp.name} (${entries[emp.id]?.[date] ?? 'UNASSIGNED'})`);

          // Find backup candidates in the same pod who are WORKING or WEEKLY_OFF and not already assigned to this brand-process
          const assignedIds = new Set(assigned.map((e) => e.id));
          const backups = activeEmployees
            .filter(
              (e) =>
                e.podId === brand.podId &&
                !assignedIds.has(e.id) &&
                (entries[e.id]?.[date] === 'WORKING' || entries[e.id]?.[date] === 'WEEKLY_OFF')
            )
            .slice(0, 3)
            .map((e) => `Assign backup ${e.name} (same pod)`);

          conflicts.push({
            id: `gap-${date}-${brand.id}-${proc.processName}`,
            severity: 'CRITICAL',
            type: 'COVERAGE_GAP',
            date,
            brandId: brand.id,
            processName: proc.processName,
            message: `${brand.name} (${proc.processName}) needs ${required} staff on ${date}, but only ${assignedAvailable} available.${
              unavailableReasons.length > 0 ? ` Unavailable: ${unavailableReasons.join(', ')}.` : ' No employees assigned.'
            }`,
            suggestions:
              backups.length > 0
                ? backups
                : ['Reassign an available employee from another pod or adjust leave/off.'],
          });
        }
      }
    }
  }

  // 2. Validate employee preference overrides & over-allocation
  for (const emp of activeEmployees) {
    const prefOffSet = new Set(emp.preferredWeeklyOffs);
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
    const distinctBrands = new Set(empAssignments.map((a) => a.brandId));

    for (const date of dates) {
      const status = entries[emp.id]?.[date];
      const dow = getDayOfWeek(date);

      if (status === 'WORKING' && prefOffSet.has(dow)) {
        preferenceOverrides++;
        conflicts.push({
          id: `pref-${emp.id}-${date}`,
          severity: 'WARNING',
          type: 'PREFERENCE_OVERRIDE',
          date,
          employeeId: emp.id,
          message: `${emp.name} is scheduled to work on ${date} despite preferred weekly off.`,
          suggestions: ['Keep as-is to satisfy mandatory client coverage, or assign a backup.'],
        });
      }

      if (status === 'WORKING' && distinctBrands.size >= 3) {
        conflicts.push({
          id: `over-${emp.id}-${date}`,
          severity: 'WARNING',
          type: 'OVER_ALLOCATED',
          date,
          employeeId: emp.id,
          message: `${emp.name} is covering ${distinctBrands.size} brands simultaneously on ${date}.`,
          suggestions: ['Verify workload or distribute one brand to another pod member.'],
        });
      }
    }
  }

  const coverageRate =
    totalRequiredSlots > 0 ? Math.round((coveredSlots / totalRequiredSlots) * 1000) / 10 : 100;

  return {
    year,
    month,
    dates,
    entries,
    conflicts,
    coverage,
    stats: {
      totalRequiredSlots,
      coveredSlots,
      coverageRate,
      criticalConflicts,
      preferenceOverrides,
    },
  };
}
