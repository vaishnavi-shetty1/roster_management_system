import { describe, expect, it } from 'vitest';
import { generateMonthlyRoster, validateRoster } from './scheduler';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_BRANDS,
  INITIAL_EMPLOYEES,
  INITIAL_HOLIDAYS,
  INITIAL_PODS,
} from '../data/sampleData';

describe('Smart Roster Scheduling Engine', () => {
  it('generates a full monthly roster for 32 employees and 15 brands', () => {
    const roster = generateMonthlyRoster({
      year: 2026,
      month: 12,
      pods: INITIAL_PODS,
      employees: INITIAL_EMPLOYEES,
      brands: INITIAL_BRANDS,
      assignments: INITIAL_ASSIGNMENTS,
      publicHolidays: INITIAL_HOLIDAYS,
    });

    expect(roster.dates).toHaveLength(31);
    expect(Object.keys(roster.entries)).toHaveLength(32);
    expect(roster.stats.totalRequiredSlots).toBeGreaterThan(0);
  });

  it('prioritizes mandatory client coverage over preferred weekly off and logs a warning', () => {
    const roster = generateMonthlyRoster({
      year: 2026,
      month: 12,
      pods: [{ id: 'p1', name: 'Pod 1', leadId: 'e1' }],
      employees: [
        {
          id: 'e1',
          name: 'Alice',
          role: 'member',
          podId: 'p1',
          preferredWeeklyOffs: [0], // Sunday
          leaves: [],
          compOffs: [],
          isActive: true,
        },
      ],
      brands: [
        {
          id: 'b1',
          name: 'Brand365',
          podId: 'p1',
          processes: [{ processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 }],
        },
      ],
      assignments: [{ id: 'a1', employeeId: 'e1', brandId: 'b1', processName: 'ALL' }],
      publicHolidays: [],
    });

    // 2026-12-06 is a Sunday
    expect(roster.entries['e1']['2026-12-06']).toBe('WORKING');
    expect(roster.stats.criticalConflicts).toBe(0);
    expect(roster.stats.preferenceOverrides).toBeGreaterThan(0);
    expect(
      roster.conflicts.some(
        (c) => c.type === 'PREFERENCE_OVERRIDE' && c.date === '2026-12-06' && c.employeeId === 'e1'
      )
    ).toBe(true);
  });

  it('flags a critical coverage gap when a single-resource brand employee is on planned leave', () => {
    const roster = generateMonthlyRoster({
      year: 2026,
      month: 12,
      pods: [{ id: 'p1', name: 'Pod 1', leadId: 'e1' }],
      employees: [
        {
          id: 'e1',
          name: 'Alice',
          role: 'member',
          podId: 'p1',
          preferredWeeklyOffs: [0],
          leaves: ['2026-12-10'],
          compOffs: [],
          isActive: true,
        },
      ],
      brands: [
        {
          id: 'b1',
          name: 'SoloBrand',
          podId: 'p1',
          processes: [{ processName: 'CS', operatingCalendar: '365_DAYS', minStaffing: 1 }],
        },
      ],
      assignments: [{ id: 'a1', employeeId: 'e1', brandId: 'b1', processName: 'ALL' }],
      publicHolidays: [],
    });

    expect(roster.entries['e1']['2026-12-10']).toBe('PLANNED_LEAVE');
    expect(roster.stats.criticalConflicts).toBe(1);
    const gap = roster.conflicts.find((c) => c.type === 'COVERAGE_GAP');
    expect(gap).toBeDefined();
    expect(gap?.date).toBe('2026-12-10');
  });

  it('re-validates immediately when a manual edit creates a coverage gap', () => {
    const input = {
      year: 2026,
      month: 12,
      pods: [{ id: 'p1', name: 'Pod 1', leadId: 'e1' }],
      employees: [
        {
          id: 'e1',
          name: 'Alice',
          role: 'member' as const,
          podId: 'p1',
          preferredWeeklyOffs: [0],
          leaves: [],
          compOffs: [],
          isActive: true,
        },
      ],
      brands: [
        {
          id: 'b1',
          name: 'SoloBrand',
          podId: 'p1',
          processes: [{ processName: 'CS', operatingCalendar: '365_DAYS' as const, minStaffing: 1 }],
        },
      ],
      assignments: [{ id: 'a1', employeeId: 'e1', brandId: 'b1', processName: 'ALL' }],
      publicHolidays: [],
    };

    const initial = generateMonthlyRoster(input);
    expect(initial.stats.criticalConflicts).toBe(0);

    const edited = structuredClone(initial.entries);
    edited['e1']['2026-12-15'] = 'PLANNED_LEAVE';
    const revalidated = validateRoster(input, edited);

    expect(revalidated.stats.criticalConflicts).toBe(1);
    expect(revalidated.conflicts[0].date).toBe('2026-12-15');
  });
});
