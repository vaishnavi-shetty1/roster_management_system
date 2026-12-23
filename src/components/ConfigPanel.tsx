import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  Assignment,
  Brand,
  Employee,
  OperatingCalendar,
  Pod,
  PublicHoliday,
} from '../engine/types';

interface ConfigPanelProps {
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  onAddEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onAddLeave: (empId: string, date: string, type: 'leave' | 'compOff') => void;
  onAddBrand: (brand: Brand) => void;
  onDeleteBrand: (id: string) => void;
  onAddAssignment: (asg: Assignment) => void;
  onDeleteAssignment: (id: string) => void;
  onAddHoliday: (h: PublicHoliday) => void;
  onDeleteHoliday: (date: string) => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  pods,
  employees,
  brands,
  assignments,
  publicHolidays,
  onAddEmployee,
  onDeleteEmployee,
  onAddLeave,
  onAddBrand,
  onDeleteBrand,
  onAddAssignment,
  onDeleteAssignment,
  onAddHoliday,
  onDeleteHoliday,
}) => {
  const [subTab, setSubTab] = useState<'employees' | 'brands' | 'assignments' | 'holidays'>('employees');

  // Employee form
  const [empName, setEmpName] = useState('');
  const [empPod, setEmpPod] = useState(pods[0]?.id ?? 'pod-1');
  const [empRole, setEmpRole] = useState<'member' | 'pod_lead'>('member');
  const [empPrefOff, setEmpPrefOff] = useState(0);

  // Leave form
  const [leaveEmpId, setLeaveEmpId] = useState(employees[0]?.id ?? '');
  const [leaveDate, setLeaveDate] = useState('2026-12-20');
  const [leaveType, setLeaveType] = useState<'leave' | 'compOff'>('leave');

  // Brand form
  const [brandName, setBrandName] = useState('');
  const [brandPod, setBrandPod] = useState(pods[0]?.id ?? 'pod-1');
  const [brandProcess, setBrandProcess] = useState('CS');
  const [brandCal, setBrandCal] = useState<OperatingCalendar>('365_DAYS');
  const [brandMinStaff, setBrandMinStaff] = useState(1);

  // Assignment form
  const [asgEmp, setAsgEmp] = useState(employees[0]?.id ?? '');
  const [asgBrand, setAsgBrand] = useState(brands[0]?.id ?? '');
  const [asgProc, setAsgProc] = useState('ALL');

  // Holiday form
  const [holDate, setHolDate] = useState('');
  const [holName, setHolName] = useState('');

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;
    onAddEmployee({
      id: `emp-${Date.now()}`,
      name: empName.trim(),
      role: empRole,
      podId: empPod,
      preferredWeeklyOffs: [empPrefOff],
      leaves: [],
      compOffs: [],
      isActive: true,
    });
    setEmpName('');
  };

  const handleCreateLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveEmpId || !leaveDate) return;
    onAddLeave(leaveEmpId, leaveDate, leaveType);
  };

  const handleCreateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    onAddBrand({
      id: `brand-${Date.now()}`,
      name: brandName.trim(),
      podId: brandPod,
      processes: [
        {
          processName: brandProcess.trim() || 'CS',
          operatingCalendar: brandCal,
          minStaffing: Math.max(1, brandMinStaff),
        },
      ],
    });
    setBrandName('');
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgEmp || !asgBrand) return;
    onAddAssignment({
      id: `asg-${Date.now()}`,
      employeeId: asgEmp,
      brandId: asgBrand,
      processName: asgProc.trim() || 'ALL',
    });
  };

  const handleCreateHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holDate || !holName.trim()) return;
    onAddHoliday({ date: holDate, name: holName.trim() });
    setHolDate('');
    setHolName('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {(
          [
            ['employees', `Employees (${employees.length})`],
            ['brands', `Brands & Rules (${brands.length})`],
            ['assignments', `Assignments (${assignments.length})`],
            ['holidays', `Public Holidays (${publicHolidays.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setSubTab(key)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg ${
              subTab === key
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'employees' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800">Add Employee</h3>
            <form onSubmit={handleCreateEmployee} className="space-y-3">
              <input
                type="text"
                placeholder="Employee Name"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={empPod}
                  onChange={(e) => setEmpPod(e.target.value)}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                >
                  {pods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={empRole}
                  onChange={(e) => setEmpRole(e.target.value as 'member' | 'pod_lead')}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                >
                  <option value="member">Member</option>
                  <option value="pod_lead">Pod Lead</option>
                </select>
                <select
                  value={empPrefOff}
                  onChange={(e) => setEmpPrefOff(Number(e.target.value))}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                >
                  <option value={0}>Pref Off: Sun</option>
                  <option value={1}>Pref Off: Mon</option>
                  <option value={2}>Pref Off: Tue</option>
                  <option value={3}>Pref Off: Wed</option>
                  <option value={4}>Pref Off: Thu</option>
                  <option value={5}>Pref Off: Fri</option>
                  <option value={6}>Pref Off: Sat</option>
                </select>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-4 h-4" /> Add Employee
              </button>
            </form>

            <hr className="border-slate-200" />
            <h3 className="text-sm font-semibold text-slate-800">
              Add Planned Leave / Comp-Off (Test Change Impact)
            </h3>
            <form onSubmit={handleCreateLeave} className="grid grid-cols-3 gap-2">
              <select
                value={leaveEmpId}
                onChange={(e) => setLeaveEmpId(e.target.value)}
                className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
                className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
              />
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as 'leave' | 'compOff')}
                className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
              >
                <option value="leave">Planned Leave</option>
                <option value="compOff">Comp-Off</option>
              </select>
              <button
                type="submit"
                className="col-span-3 inline-flex justify-center items-center gap-1.5 px-3 py-1.5 bg-rose-600 text-white text-sm font-medium rounded-lg hover:bg-rose-700"
              >
                Apply Leave / Comp-Off & Re-validate
              </button>
            </form>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 max-h-[420px] overflow-y-auto">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Team Directory</h3>
            <div className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <div key={emp.id} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-800">
                      {emp.name}{' '}
                      {emp.role === 'pod_lead' && (
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                          Pod Lead
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      Leaves: {emp.leaves.length} | Comp-Offs: {emp.compOffs.length}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteEmployee(emp.id)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Remove employee"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">Add Brand & Working Rule</h3>
            <form onSubmit={handleCreateBrand} className="space-y-3">
              <input
                type="text"
                placeholder="Brand Name"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={brandPod}
                  onChange={(e) => setBrandPod(e.target.value)}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                >
                  {pods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Process (e.g. CS, ACC, NDR)"
                  value={brandProcess}
                  onChange={(e) => setBrandProcess(e.target.value)}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={brandCal}
                  onChange={(e) => setBrandCal(e.target.value as OperatingCalendar)}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                >
                  <option value="365_DAYS">365 Days (Incl. Sun & Holidays)</option>
                  <option value="EXCEPT_PUBLIC_HOLIDAYS">Daily Except Public Holidays</option>
                  <option value="OFF_SUNDAYS_AND_HOLIDAYS">Off Sundays & Public Holidays</option>
                </select>
                <input
                  type="number"
                  min={1}
                  value={brandMinStaff}
                  onChange={(e) => setBrandMinStaff(Number(e.target.value))}
                  className="text-sm border border-slate-300 rounded-lg px-2 py-1.5"
                  placeholder="Min Staffing"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-4 h-4" /> Add Brand
              </button>
            </form>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 max-h-[420px] overflow-y-auto">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Configured Brands</h3>
            <div className="divide-y divide-slate-100">
              {brands.map((b) => (
                <div key={b.id} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-800">{b.name}</div>
                    <div className="text-xs text-slate-500">
                      {b.processes
                        .map((p) => `${p.processName}: ${p.operatingCalendar} (min ${p.minStaffing})`)
                        .join(' | ')}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteBrand(b.id)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Remove brand"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">Assign Employee to Brand</h3>
            <form onSubmit={handleCreateAssignment} className="space-y-3">
              <select
                value={asgEmp}
                onChange={(e) => setAsgEmp(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
              <select
                value={asgBrand}
                onChange={(e) => setAsgBrand(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Process ('ALL' or e.g. CS, ACC, NDR)"
                value={asgProc}
                onChange={(e) => setAsgProc(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-4 h-4" /> Add Assignment
              </button>
            </form>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 max-h-[420px] overflow-y-auto">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Current Assignments</h3>
            <div className="divide-y divide-slate-100">
              {assignments.map((a) => {
                const emp = employees.find((e) => e.id === a.employeeId);
                const brand = brands.find((b) => b.id === a.brandId);
                return (
                  <div key={a.id} className="py-2 flex items-center justify-between text-sm">
                    <div>
                      <span className="font-medium text-slate-800">{emp?.name ?? a.employeeId}</span>
                      <span className="text-slate-400 mx-1.5">→</span>
                      <span className="font-medium text-indigo-700">{brand?.name ?? a.brandId}</span>
                      <span className="ml-2 text-xs bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {a.processName}
                      </span>
                    </div>
                    <button
                      onClick={() => onDeleteAssignment(a.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'holidays' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">Add Public Holiday</h3>
            <form onSubmit={handleCreateHoliday} className="space-y-3">
              <input
                type="date"
                value={holDate}
                onChange={(e) => setHolDate(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              />
              <input
                type="text"
                placeholder="Holiday Name"
                value={holName}
                onChange={(e) => setHolName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800"
              >
                <Plus className="w-4 h-4" /> Add Holiday
              </button>
            </form>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800 mb-3">Public Holidays</h3>
            <div className="divide-y divide-slate-100">
              {publicHolidays.map((h) => (
                <div key={h.date} className="py-2 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-slate-800">{h.name}</span>
                    <span className="ml-2 text-xs text-slate-500">{h.date}</span>
                  </div>
                  <button
                    onClick={() => onDeleteHoliday(h.date)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
