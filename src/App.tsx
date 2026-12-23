import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Download,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_BRANDS,
  INITIAL_EMPLOYEES,
  INITIAL_HOLIDAYS,
  INITIAL_PODS,
} from './data/sampleData';
import { generateMonthlyRoster, validateRoster } from './engine/scheduler';
import type {
  Assignment,
  Brand,
  DayStatus,
  Employee,
  Pod,
  PublicHoliday,
} from './engine/types';
import { RosterGrid } from './components/RosterGrid';
import { ConflictsPanel } from './components/ConflictsPanel';
import { ConfigPanel } from './components/ConfigPanel';

const STORAGE_KEY = 'datastraw_roster_state_v1';

export function App() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [activeTab, setActiveTab] = useState<'roster' | 'conflicts' | 'config'>('roster');

  const [pods, setPods] = useState<Pod[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).pods : INITIAL_PODS;
  });
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).employees : INITIAL_EMPLOYEES;
  });
  const [brands, setBrands] = useState<Brand[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).brands : INITIAL_BRANDS;
  });
  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).assignments : INITIAL_ASSIGNMENTS;
  });
  const [publicHolidays, setPublicHolidays] = useState<PublicHoliday[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).publicHolidays : INITIAL_HOLIDAYS;
  });

  const [manualEntries, setManualEntries] = useState<Record<string, Record<string, DayStatus>> | null>(
    null
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ pods, employees, brands, assignments, publicHolidays })
    );
  }, [pods, employees, brands, assignments, publicHolidays]);

  const roster = useMemo(() => {
    const input = { year, month, pods, employees, brands, assignments, publicHolidays };
    if (manualEntries) {
      return validateRoster(input, manualEntries);
    }
    return generateMonthlyRoster(input);
  }, [year, month, pods, employees, brands, assignments, publicHolidays, manualEntries]);

  const handleRegenerate = () => {
    setManualEntries(null);
  };

  const handleResetSampleData = () => {
    setPods(INITIAL_PODS);
    setEmployees(INITIAL_EMPLOYEES);
    setBrands(INITIAL_BRANDS);
    setAssignments(INITIAL_ASSIGNMENTS);
    setPublicHolidays(INITIAL_HOLIDAYS);
    setManualEntries(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleCellChange = (employeeId: string, date: string, newStatus: DayStatus) => {
    const baseEntries = structuredClone(roster.entries);
    if (!baseEntries[employeeId]) baseEntries[employeeId] = {};
    baseEntries[employeeId][date] = newStatus;
    setManualEntries(baseEntries);
  };

  const handleExportCSV = () => {
    const header = ['Employee', 'Role', 'Pod', ...roster.dates];
    const rows = employees
      .filter((e) => e.isActive)
      .map((emp) => {
        const podName = pods.find((p) => p.id === emp.podId)?.name ?? emp.podId;
        const cells = roster.dates.map((d) => roster.entries[emp.id]?.[d] ?? 'WORKING');
        return [emp.name, emp.role, podName, ...cells].map((v) => `"${v}"`).join(',');
      });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roster-${year}-${String(month).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Smart Roster Management System
            </h1>
            <p className="text-sm text-slate-500">
              Multi-Brand, Multi-Process & Pod Scheduling Engine
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={month}
              onChange={(e) => {
                setMonth(Number(e.target.value));
                setManualEntries(null);
              }}
              className="text-sm border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2026, m - 1, 1).toLocaleString('en-US', { month: 'long' })}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={year}
              onChange={(e) => {
                setYear(Number(e.target.value));
                setManualEntries(null);
              }}
              className="w-20 text-sm border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
            />
            <button
              onClick={handleRegenerate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Generate Roster
            </button>
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
            <button
              onClick={handleResetSampleData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
              title="Reset to default 32-employee sample dataset"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-sm text-slate-500 font-medium">Active Team / Brands</div>
            <div className="text-3xl font-bold text-slate-900 mt-1">
              {employees.filter((e) => e.isActive).length}{' '}
              <span className="text-base font-normal text-slate-500">/ {brands.length} brands</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-sm text-slate-500 font-medium">Client Coverage Rate</div>
            <div className="text-3xl font-bold text-emerald-600 mt-1">
              {roster.stats.coverageRate}%
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-sm text-slate-500 font-medium">Critical Coverage Gaps</div>
            <div
              className={`text-3xl font-bold mt-1 ${
                roster.stats.criticalConflicts > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {roster.stats.criticalConflicts}
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-sm text-slate-500 font-medium">Preference Overrides</div>
            <div className="text-3xl font-bold text-amber-600 mt-1">
              {roster.stats.preferenceOverrides}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('roster')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-base font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'roster'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Calendar className="w-4 h-4" /> Roster Views
          </button>
          <button
            onClick={() => setActiveTab('conflicts')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-base font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'conflicts'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {roster.stats.criticalConflicts > 0 ? (
              <ShieldAlert className="w-4 h-4 text-rose-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            )}
            Conflicts & Validation ({roster.conflicts.length})
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`inline-flex items-center gap-2 px-4 py-3 text-base font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'config'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Settings className="w-4 h-4" /> Team, Brands & Rules
            <Users className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'roster' && (
          <RosterGrid
            roster={roster}
            pods={pods}
            employees={employees}
            brands={brands}
            assignments={assignments}
            onCellChange={handleCellChange}
          />
        )}

        {activeTab === 'conflicts' && <ConflictsPanel conflicts={roster.conflicts} />}

        {activeTab === 'config' && (
          <ConfigPanel
            pods={pods}
            employees={employees}
            brands={brands}
            assignments={assignments}
            publicHolidays={publicHolidays}
            onAddEmployee={(emp) => setEmployees((prev) => [...prev, emp])}
            onDeleteEmployee={(id) => {
              setEmployees((prev) => prev.filter((e) => e.id !== id));
              setAssignments((prev) => prev.filter((a) => a.employeeId !== id));
            }}
            onAddLeave={(empId, date, type) => {
              setEmployees((prev) =>
                prev.map((e) => {
                  if (e.id !== empId) return e;
                  if (type === 'leave') {
                    return { ...e, leaves: Array.from(new Set([...e.leaves, date])) };
                  }
                  return { ...e, compOffs: Array.from(new Set([...e.compOffs, date])) };
                })
              );
              setManualEntries(null);
            }}
            onAddBrand={(brand) => setBrands((prev) => [...prev, brand])}
            onDeleteBrand={(id) => {
              setBrands((prev) => prev.filter((b) => b.id !== id));
              setAssignments((prev) => prev.filter((a) => a.brandId !== id));
            }}
            onAddAssignment={(asg) => setAssignments((prev) => [...prev, asg])}
            onDeleteAssignment={(id) =>
              setAssignments((prev) => prev.filter((a) => a.id !== id))
            }
            onAddHoliday={(h) => setPublicHolidays((prev) => [...prev, h])}
            onDeleteHoliday={(date) =>
              setPublicHolidays((prev) => prev.filter((h) => h.date !== date))
            }
          />
        )}
      </main>
    </div>
  );
}

export default App;
