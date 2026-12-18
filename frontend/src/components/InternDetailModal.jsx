import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { motion, useDragControls } from "framer-motion";
import InternAvatar from "./InternAvatar";
import SlotChip from "./SlotChip";
import { DAYS, DAY_LABELS, memberColor, isSlotLive, isSlotPast, deptStyle, totalDuration } from "../utils/helpers";
import { X, CalendarDays, PartyPopper } from "lucide-react";

const FULL_DAY = {
    sunday: "Sunday", monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
    thursday: "Thursday", friday: "Friday", saturday: "Saturday",
};

export default function InternDetailModal({ intern, schedule, now, onClose }) {
    const today = DAYS[now.getDay()];
    const panelRef = useRef(null);
    const closeRef = useRef(null);
    const dragControls = useDragControls();

    useEffect(() => {
        closeRef.current?.focus();
        const handler = (e) => {
            if (e.key === "Escape") return onClose();
            if (e.key !== "Tab") return;
            // Keep Tab inside the dialog
            const nodes = panelRef.current.querySelectorAll(
                'button, [href], input, [tabindex]:not([tabindex="-1"])',
            );
            const first = nodes[0];
            const last = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener("keydown", handler);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", handler);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    const dept = deptStyle(intern.department);
    const internSchedule = schedule?.[intern.id] || {};
    const totalClasses = DAYS.reduce((acc, d) => acc + (internSchedule[d]?.length || 0), 0);
    const titleId = `member-${intern.id}-title`;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
            <motion.div
                className="absolute inset-0 bg-black/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            />

            <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ type: "spring", stiffness: 400, damping: 35 }}
                drag="y"
                dragListener={false}
                dragControls={dragControls}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.6 }}
                onDragEnd={(_, info) => {
                    if (info.offset.y > 120 || info.velocity.y > 500) onClose();
                }}
                className="relative z-10 w-full sm:max-w-lg bg-canvas dark:bg-[#0f172a] border border-slate-200 dark:border-white/10
          rounded-t-3xl sm:rounded-3xl max-h-[90vh] flex flex-col overflow-hidden transition-colors"
            >
                {/* Drag handle (mobile): pull down to close */}
                <div
                    className="shrink-0 flex justify-center pt-3 pb-1 sm:hidden touch-none cursor-grab"
                    onPointerDown={(e) => dragControls.start(e)}
                    aria-hidden="true"
                >
                    <div className="w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full" />
                </div>

                <div className="shrink-0 flex items-center gap-3 sm:gap-4 px-4 sm:px-6 pt-4 pb-5 border-b border-slate-200 dark:border-white/10 transition-colors">
                    <InternAvatar intern={intern} size="lg" />
                    <div className="flex-1 min-w-0">
                        <h2 id={titleId} className="text-lg font-bold text-slate-900 dark:text-white transition-colors">
                            {intern.name}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${dept.bg} ${dept.text} ${dept.border}`}>
                                {intern.department}
                            </span>
                            <span className="sm:hidden text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                                {totalClasses} classes/wk
                            </span>
                        </div>
                    </div>
                    <div className="hidden sm:block text-center">
                        <div className="text-2xl font-bold text-brand-700 dark:text-brand-400 transition-colors">{totalClasses}</div>
                        <div className="text-[10px] text-slate-600 dark:text-slate-400 uppercase tracking-wide">classes/wk</div>
                    </div>
                    <button
                        ref={closeRef}
                        onClick={onClose}
                        aria-label="Close"
                        className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-200/50 dark:bg-white/5
              hover:bg-brand-50 dark:hover:bg-brand-500/20 text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-all"
                    >
                        <X size={20} strokeWidth={2.5} />
                    </button>
                </div>

                <div
                    tabIndex={0}
                    aria-label="Weekly schedule"
                    className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-4 pb-6 space-y-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
                >
                    <div className="flex items-center gap-2 mb-4 text-slate-600 dark:text-slate-400 transition-colors">
                        <CalendarDays size={18} strokeWidth={2} aria-hidden="true" />
                        <h3 className="text-xs font-semibold uppercase tracking-wider">Full weekly schedule</h3>
                    </div>
                    {DAYS.map((day) => {
                        const slots = internSchedule[day] || [];
                        const isToday = day === today;
                        return (
                            <section
                                key={day}
                                aria-label={FULL_DAY[day]}
                                className={[
                                    "rounded-2xl p-3 border transition-all",
                                    isToday
                                        ? "bg-brand-50 dark:bg-brand-500/10 border-brand-200 dark:border-brand-500/30"
                                        : "bg-paper dark:bg-white/3 border-slate-200 dark:border-white/8",
                                ].join(" ")}
                            >
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className={`text-xs font-bold uppercase tracking-wider ${isToday ? "text-brand-700 dark:text-brand-400" : "text-slate-600 dark:text-slate-400"}`}>
                                        {FULL_DAY[day]}
                                    </span>
                                    {isToday && (
                                        <span className="text-[10px] bg-brand-100 dark:bg-brand-500/20 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-500/30 px-2 py-0.5 rounded-full font-bold">
                                            Today
                                        </span>
                                    )}
                                    <span className="ml-auto text-xs text-slate-600 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                        {slots.length === 0 ? (
                                            <>
                                                <PartyPopper size={14} className="text-amber-500" aria-hidden="true" />
                                                Free
                                            </>
                                        ) : (
                                            `${totalDuration(slots)} in class`
                                        )}
                                    </span>
                                </div>

                                {slots.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {slots.map((slot, i) => (
                                            <SlotChip
                                                key={i}
                                                slot={slot}
                                                color={memberColor(intern.id)}
                                                isLive={isToday && isSlotLive(slot.start, slot.end, now)}
                                                isPast={isToday && isSlotPast(slot, now)}
                                                className="grow sm:grow-0"
                                            />
                                        ))}
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            </motion.div>
        </div>,
        document.body,
    );
}
