import { deptStyle } from "../utils/helpers";

const IDLE =
    "bg-paper dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10";

export default function DepartmentFilter({ departments, selected, onSelect }) {
    // One department means the filter can't narrow anything
    if (departments.length <= 1) return null;

    return (
        <div className="flex flex-wrap gap-2 pb-1" role="group" aria-label="Department">
            {["All", ...departments].map((dept) => {
                const isActive = selected === dept;
                const active =
                    dept === "All"
                        ? "bg-slate-700 dark:bg-brand-600 text-white border-slate-600 dark:border-brand-600"
                        : deptStyle(dept).active;
                return (
                    <button
                        key={dept}
                        onClick={() => onSelect(dept)}
                        aria-pressed={isActive}
                        className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${isActive ? active : IDLE}`}
                    >
                        {dept}
                    </button>
                );
            })}
        </div>
    );
}
