import React, { useState } from 'react';
import type {
  Assignment,
  Brand,
  DayStatus,
  Employee,
  Pod,
  RosterData,
} from '../engine/types';
import { getDayOfWeek } from '../engine/scheduler';

export type RosterViewMode = 'company' | 'pod' | 'brand' | 'process' | 'employee';

interface RosterGridProps {
  roster: RosterData;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  onCellChange: (employeeId: string, date: string, newStatus: DayStatus) => void;
}

const STATUS_OPTIONS: { value: DayStatus; label: string; fullLabel: string }[] = [
  { value: 'WORKING', label: 'W', fullLabel: 'W - Working' },
  { value: 'WEEKLY_OFF', label: 'WO', fullLabel: 'WO - Weekly Off' },
  { value: 'PLANNED_LEAVE', label: 'L', fullLabel: 'L - Planned Leave' },
  { value: 'COMP_OFF', label: 'CO', fullLabel: 'CO - Comp-Off' },
  { value: 'HOLIDAY_OFF', label: 'H', fullLabel: 'H - Holiday Off' },
];

const STATUS_STYLES: Record<DayStatus, { label: string; cls: string; title: string }> = {
  WORKING: {
    label: 'W',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200',
    title: 'Working',
  },
  WEEKLY_OFF: {
    label: 'WO',
    cls: 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200',
    title: 'Weekly Off',
  },
  PLANNED_LEAVE: {
    label: 'L',
    cls: 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200',
    title: 'Planned Leave',
  },
  COMP_OFF: {
    label: 'CO',
    cls: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200',
    title: 'Comp-Off',
  },
  HOLIDAY_OFF: {
    label: 'H',
    cls: 'bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200',
    title: 'Public Holiday Off',
  },
};

const DAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const RosterGrid: React.FC<RosterGridProps> = ({
  roster,
  pods,
  employees,
  brands,
  assignments,
  onCellChange,
}) => {
  const [viewMode, setViewMode] = useState<RosterViewMode>('company');
  const [selectedPodId, setSelectedPodId] = useState<string>(pods[0]?.id ?? '');
  const [selectedBrandId, setSelectedBrandId] = useState<string>(brands[0]?.id ?? '');
  const [selectedProcess, setSelectedProcess] = useState<string>('CS');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(employees[0]?.id ?? '');

  const allProcessNames = Array.from(
    new Set(brands.flatMap((b) => b.processes.map((p) => p.processName)))
  );

  let visibleEmployees = employees.filter((e) => e.isActive);
  if (viewMode === 'pod') {
    visibleEmployees = visibleEmployees.filter((e) => e.podId === selectedPodId);
  } else if (viewMode === 'brand') {
    const assignedIds = new Set(
      assignments.filter((a) => a.brandId === selectedBrandId).map((a) => a.employeeId)
    );
    visibleEmployees = visibleEmployees.filter((e) => assignedIds.has(e.id));
  } else if (viewMode === 'process') {
    const assignedIds = new Set(
      assignments
        .filter((a) => a.processName === 'ALL' || a.processName === selectedProcess)
        .map((a) => a.employeeId)
    );
    visibleEmployees = visibleEmployees.filter((e) => assignedIds.has(e.id));
  } else if (viewMode === 'employee') {
    visibleEmployees = visibleEmployees.filter((e) => e.id === selectedEmployeeId);
  }

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);

  return (
    <div className="space-y-4">
      {/* View Switcher & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['company', 'Company-Wide'],
              ['pod', 'Pod-Wise'],
              ['brand', 'Brand-Wise'],
              ['process', 'Process-Wise'],
              ['employee', 'Employee-Wise'],
            ] as [RosterViewMode, string][]
          ).map(([mode, label]) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                viewMode === mode
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {viewMode === 'pod' && (
            <select
              value={selectedPodId}
              onChange={(e) => setSelectedPodId(e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
            >
              {pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          {viewMode === 'brand' && (
            <select
              value={selectedBrandId}
              onChange={(e) => setSelectedBrandId(e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}
          {viewMode === 'process' && (
            <select
              value={selectedProcess}
              onChange={(e) => setSelectedProcess(e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
            >
              {allProcessNames.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
            </select>
          )}
          {viewMode === 'employee' && (
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white"
            >
              {employees
                .filter((e) => e.isActive)
                .map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
            </select>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 px-1">
        <span className="font-medium text-slate-700">Select any cell dropdown to update:</span>
        {Object.entries(STATUS_STYLES).map(([key, val]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className={`px-1.5 py-0.5 rounded border font-semibold ${val.cls}`}>
              {val.label}
            </span>
            <span>{key.replace('_', ' ')}</span>
          </span>
        ))}
      </div>

      {/* Brand-Wise Daily Coverage Summary */}
      {viewMode === 'brand' && selectedBrand && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs overflow-x-auto">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">
            Daily Process Coverage — {selectedBrand.name}
          </h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr>
                <th className="text-left py-1.5 px-2 bg-slate-50 border border-slate-200 min-w-[120px]">
                  Process
                </th>
                {roster.dates.map((d) => (
                  <th
                    key={d}
                    className="py-1 px-1 bg-slate-50 border border-slate-200 text-center min-w-[32px]"
                  >
                    {d.slice(8)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selectedBrand.processes.map((proc) => (
                <tr key={proc.processName}>
                  <td className="py-1.5 px-2 border border-slate-200 font-medium text-slate-700">
                    {proc.processName} (min {proc.minStaffing})
                  </td>
                  {roster.dates.map((d) => {
                    const cov = roster.coverage.find(
                      (c) =>
                        c.date === d &&
                        c.brandId === selectedBrand.id &&
                        c.processName === proc.processName
                    );
                    if (!cov || cov.status === 'NOT_REQUIRED') {
                      return (
                        <td
                          key={d}
                          className="border border-slate-200 text-center text-slate-300 bg-slate-50"
                        >
                          -
                        </td>
                      );
                    }
                    return (
                      <td
                        key={d}
                        title={`Required: ${cov.required}, Available: ${cov.assignedAvailable}`}
                        className={`border border-slate-200 text-center font-semibold ${
                          cov.status === 'COVERED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {cov.assignedAvailable}/{cov.required}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Main Employee Roster Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50 text-left py-2 px-3 border-b border-r border-slate-200 min-w-[180px] font-semibold text-slate-700">
                Employee ({visibleEmployees.length})
              </th>
              {roster.dates.map((d) => {
                const dow = getDayOfWeek(d);
                const isSun = dow === 0;
                return (
                  <th
                    key={d}
                    className={`py-1.5 px-1 border-b border-r border-slate-200 text-center min-w-[34px] ${
                      isSun ? 'bg-amber-50/70 text-amber-800' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div>{d.slice(8)}</div>
                    <div className="text-[10px] font-normal">{DAY_NAMES[dow]}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibleEmployees.map((emp) => {
              const empBrands = assignments
                .filter((a) => a.employeeId === emp.id)
                .map((a) => {
                  const b = brands.find((br) => br.id === a.brandId);
                  return b ? `${b.name}${a.processName === 'ALL' ? '' : ` (${a.processName})`}` : '';
                })
                .filter(Boolean)
                .join(', ');

              return (
                <tr key={emp.id} className="hover:bg-slate-50/60">
                  <td className="sticky left-0 z-10 bg-white py-1.5 px-3 border-b border-r border-slate-200">
                    <div className="font-medium text-slate-800 flex items-center gap-1.5">
                      <span>{emp.name}</span>
                      {emp.role === 'pod_lead' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">
                          Lead
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate max-w-[165px]" title={empBrands}>
                      {empBrands || 'Unassigned'}
                    </div>
                  </td>
                  {roster.dates.map((d) => {
                    const status = roster.entries[emp.id]?.[d] ?? 'WORKING';
                    const style = STATUS_STYLES[status];
                    return (
                      <td
                        key={d}
                        className="p-0.5 border-b border-r border-slate-200 text-center"
                      >
                        <select
                          value={status}
                          onChange={(e) => onCellChange(emp.id, d, e.target.value as DayStatus)}
                          title={`${emp.name} on ${d}: ${style.title}`}
                          aria-label={`${emp.name} status on ${d}`}
                          className={`w-full py-1 px-0.5 rounded border text-[11px] font-semibold text-center appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-400 ${style.cls}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
                              {opt.fullLabel}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {visibleEmployees.length === 0 && (
              <tr>
                <td
                  colSpan={roster.dates.length + 1}
                  className="py-8 text-center text-slate-500 text-sm"
                >
                  No employees match the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
