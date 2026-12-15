import { useRef } from "react";
import { DAYS, DAY_LABELS } from "../utils/helpers";
import { startOfWeek, startOfDay, addDays, format } from "date-fns";
import { motion } from "framer-motion";

export default function DaySelector({ selectedDay, onSelect, now }) {
    const buttons = useRef([]);
    const today = DAYS[now.getDay()];
    const weekStart = startOfWeek(now, { weekStartsOn: 0 }); // 0 = Sunday
    const todayStart = startOfDay(now);

    // Left/Right arrows move between days, like a toolbar
    const onKeyDown = (e, i) => {
        const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const j = (i + step + DAYS.length) % DAYS.length;
        onSelect(DAYS[j]);
        buttons.current[j]?.focus();
    };

    return (
        <div
            role="group"
            aria-label="Day of the week"
            className="flex sm:grid sm:grid-cols-7 justify-between gap-1 sm:gap-2 pb-2 pt-1 w-full"
        >
            {DAYS.map((day, i) => {
                const isToday = day === today;
                const isSelected = day === selectedDay;
                const dateObj = addDays(weekStart, i);
                const isPast = dateObj < todayStart;

                return (
                    <button
                        key={day}
                        ref={(el) => (buttons.current[i] = el)}
                        onClick={() => onSelect(day)}
                        onKeyDown={(e) => onKeyDown(e, i)}
                        aria-pressed={isSelected}
                        aria-label={`${format(dateObj, "EEEE, d MMMM")}${isToday ? " (today)" : ""}`}
                        tabIndex={isSelected ? 0 : -1}
                        className="relative flex-1 min-w-0 sm:min-w-[60px] flex flex-col items-center justify-center
              h-14 sm:h-[4.5rem] rounded-xl sm:rounded-2xl transition-all duration-300 group overflow-hidden
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#060d19]"
                    >
                        {isSelected && (
                            <motion.div
                                layoutId="activeDay"
                                className="absolute inset-0 bg-brand-700 dark:bg-brand-600 rounded-xl sm:rounded-2xl"
                                initial={false}
                                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            />
                        )}

                        {!isSelected && (
                            <div
                                className={`absolute inset-0 rounded-xl sm:rounded-2xl border transition-colors duration-300
                ${isToday ? "bg-paper dark:bg-white/5 border-brand-500 dark:border-brand-400" : "bg-paper dark:bg-white/5 border-transparent group-hover:border-slate-300 dark:group-hover:bg-white/10"}`}
                            />
                        )}

                        <div
                            aria-hidden="true"
                            className="relative z-10 flex flex-col items-center gap-0 sm:gap-0.5"
                        >
                            <span
                                className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider transition-colors
                ${isSelected ? "text-white/90" : isToday ? "text-brand-700 dark:text-brand-400" : "text-slate-600 dark:text-slate-400"}`}
                            >
                                {DAY_LABELS[day]}
                            </span>
                            <span
                                className={`text-base sm:text-xl font-black tracking-tighter transition-colors
                ${isSelected ? "text-white" : isPast ? "text-slate-600 dark:text-slate-400" : "text-slate-900 dark:text-slate-200"}`}
                            >
                                {format(dateObj, "d")}
                            </span>
                            {isToday && (
                                <span
                                    className={`w-1.5 h-1.5 mt-0.5 rounded-full
                  ${isSelected ? "bg-paper" : "bg-brand-600 dark:bg-brand-400"}`}
                                />
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
