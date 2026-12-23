# Smart Roster Management System

A browser-based operational roster management and constraint-validation tool built for multi-brand, multi-process, and pod-based D2C operations teams.

## Features
- **Deterministic Scheduling Engine (`src/engine/scheduler.ts`)**: Generates monthly rosters while distinguishing between **mandatory constraints** (client coverage, planned leaves, comp-offs, public holidays) and **soft preferences** (preferred weekly offs).
- **Realistic 32-Employee Sample Dataset (`src/data/sampleData.ts`)**: 32 employees across 4 operational pods (with pod leads) managing 15 D2C brands (~80% single-resource dedicated brands, ~20% multi-employee brands with both separate and overlapping process assignments).
- **5 Stakeholder Views**: Company-Wide, Pod-Wise, Brand-Wise (with daily process coverage matrix), Process-Wise, and Employee-Wise.
- **Live Conflict Detection & Manual Editing**: Click any cell in the roster to edit an employee's day status and immediately re-validate coverage, preference overrides, and backup suggestions.
- **Dynamic Configuration**: Add/remove employees, brands, working-day rules, assignments, planned leaves, comp-offs, and public holidays without touching code.
- **CSV Export & Local Persistence**: Export any monthly roster to CSV; changes persist in `localStorage`.

## Setup & Running Locally
```bash
npm install
npm run dev
```

Run unit tests:
```bash
npx vitest run
```

Build for production:
```bash
npm run build
```

---

## Tell Us How You Think

### 1. How did you model employees, brands, processes, pods, and their relationships?
- **Pods** group employees and brands under a `leadId` (Pod Lead).
- **Employees** belong to a `podId`, have a `role` (`member` | `pod_lead`), `preferredWeeklyOffs` (day-of-week indices), and explicit `leaves` and `compOffs` date lists.
- **Brands** belong to a `podId` and contain an array of `BrandProcessConfig` objects, each defining a `processName` (e.g., `CS`, `ACC`, `NDR`, `Retention`), an `operatingCalendar` (`365_DAYS`, `EXCEPT_PUBLIC_HOLIDAYS`, `OFF_SUNDAYS_AND_HOLIDAYS`), and `minStaffing`.
- **Assignments** decouple employees from brands/processes: a single-resource brand uses `processName: 'ALL'`, while multi-employee brands map employees to specific processes (or multiple employees to the same process).

### 2. How does your system generate a roster and determine whether it satisfies the required constraints?
1. **Baseline**: Initializes each employee's month from mandatory `PLANNED_LEAVE` and `COMP_OFF` dates, then `WEEKLY_OFF` on preferred days, and `WORKING` otherwise.
2. **Mandatory Coverage Pass**: For each day and each brand-process requiring coverage, if `workingCount < minStaffing`, the engine overrides `WEEKLY_OFF` (soft preference) to `WORKING` for assigned employees.
3. **Holiday Pass**: If all brands/processes assigned to an employee have `0` required staffing on a public holiday, the employee is marked `HOLIDAY_OFF`.
4. **Validation (`validateRoster`)**: Computes daily coverage (`COVERED`, `GAP`, `NOT_REQUIRED`) and flags `COVERAGE_GAP` (Critical), `PREFERENCE_OVERRIDE` (Warning), and `OVER_ALLOCATED` (Warning).

### 3. How did you handle the difference between single-resource brands and brands with multiple employees?
Assignments use `processName: 'ALL'` for single-resource brands so one dedicated employee satisfies all processes on that brand. Multi-employee brands use explicit process-level assignments (e.g., `CS`, `ACC`, `NDR`), allowing different employees to cover different processes—or multiple employees to share a single process with `minStaffing >= 2`.

### 4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?
If the employee is on `PLANNED_LEAVE` or `COMP_OFF`, the engine never schedules them to work. Instead, `validateRoster` flags a **Critical `COVERAGE_GAP`** for every affected process on that brand and suggests available backup employees from the same pod.

### 5. How does your system handle conflicting requirements or insufficient staffing?
It separates **mandatory constraints** from **soft preferences**. Preferred weekly offs are automatically overridden when client coverage requires it (logged as a `PREFERENCE_OVERRIDE` warning). When mandatory leaves or under-staffing make coverage impossible, it never silently produces an invalid roster—it flags `COVERAGE_GAP` with exact dates, brand/process names, and backup suggestions.

### 6. Which parts of the process did you automate, and which did you leave under human control? Why?
- **Automated**: Baseline schedule generation, holiday/operating-calendar evaluation, preference-vs-coverage resolution, and real-time conflict/gap detection.
- **Human Control**: Final approval, manual cell overrides, leave/comp-off approvals, and backup reassignments. Operational exceptions (e.g., swapping a pod lead in for a sick agent) require human judgment.

### 7. If the company doubled its team and brand count, what would you change about your solution?
Move state from `localStorage` to a backend database (PostgreSQL) with REST/GraphQL APIs, add role-based authentication for Pod Leads vs Ops Managers, and paginate/virtualize the roster grid by Pod.

### 8. If you had one additional week to work on this, what would you improve first?
Add **fairness-aware weekly-off rotation** (balancing weekend offs across multi-employee brands), **one-click backup assignment** directly from the Conflicts panel, and **roster approval workflows** with audit logs.
