import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { Conflict } from '../engine/types';

interface ConflictsPanelProps {
  conflicts: Conflict[];
}

export const ConflictsPanel: React.FC<ConflictsPanelProps> = ({ conflicts }) => {
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');

  const filtered = conflicts.filter((c) => filter === 'ALL' || c.severity === filter);
  const criticalCount = conflicts.filter((c) => c.severity === 'CRITICAL').length;
  const warningCount = conflicts.filter((c) => c.severity === 'WARNING').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">
            Validation & Conflict Report
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-semibold">
            {criticalCount} Critical
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
            {warningCount} Warnings
          </span>
        </div>

        <div className="flex gap-1.5">
          {(['ALL', 'CRITICAL', 'WARNING'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs font-medium rounded-lg ${
                filter === f
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-emerald-900">
            No conflicts found for the selected filter.
          </p>
          <p className="text-xs text-emerald-700 mt-1">
            All required brand and process coverage constraints are satisfied.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((c) => (
            <div
              key={c.id}
              className={`p-4 rounded-xl border bg-white shadow-xs flex items-start gap-3 ${
                c.severity === 'CRITICAL' ? 'border-rose-200' : 'border-amber-200'
              }`}
            >
              {c.severity === 'CRITICAL' ? (
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      c.severity === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{c.date}</span>
                </div>
                <p className="text-sm text-slate-800 font-medium mt-1">{c.message}</p>
                {c.suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.suggestions.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        Suggestion: {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
