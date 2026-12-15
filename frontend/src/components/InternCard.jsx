import { memberColor, isSlotLive, isSlotPast, deptStyle, totalDuration, getStatus } from "../utils/helpers";
import InternAvatar from "./InternAvatar";
import SlotChip from "./SlotChip";
import StatusBadge from "./StatusBadge";
import { PartyPopper } from "lucide-react";

export default function InternCard({ intern, slots, isToday, now, showDept, onClick }) {
    const dept = deptStyle(intern.department);
    const hasClass = slots.length > 0;

    return (
        <article
            className="group relative bg-paper dark:bg-white/5 dark:hover:bg-white/8 border border-slate-200 dark:border-white/10 hover:border-brand-300 dark:hover:border-white/20
        rounded-2xl p-4 transition-colors duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500"
        >
            <div className="flex items-center gap-3 mb-3">
                <InternAvatar intern={intern} size="md" />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">
                        {/* Stretched button: whole card is clickable, but markup stays valid */}
                        <button
                            type="button"
                            onClick={(e) => onClick(intern, e.currentTarget)}
                            className="text-left focus:outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
                        >
                            {intern.name}
                            <span className="sr-only"> — view weekly schedule</span>
                        </button>
                    </h3>
                    {showDept && (
                        <span
                            className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${dept.bg} ${dept.text} ${dept.border}`}
                        >
                            {intern.department}
                        </span>
                    )}
                </div>
            </div>

            {isToday && (
                <div className="mb-2">
                    <StatusBadge status={getStatus(slots, now)} hasSlots={hasClass} now={now} />
                </div>
            )}

            {hasClass ? (
                <div className="flex flex-col gap-2">
                    {slots.map((slot, i) => (
                        <SlotChip
                            key={i}
                            slot={slot}
                            color={memberColor(intern.id)}
                            isLive={isToday && isSlotLive(slot.start, slot.end, now)}
                            isPast={isToday && isSlotPast(slot, now)}
                            className="py-2.5"
                        />
                    ))}
                </div>
            ) : (
                !isToday && (
                    <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl text-sm font-medium text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20">
                        <PartyPopper size={18} aria-hidden="true" />
                        <span>Free day! No classes.</span>
                    </div>
                )
            )}

            {hasClass && (
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {slots.length} {slots.length === 1 ? "class" : "classes"} · {totalDuration(slots)} in class
                </p>
            )}
        </article>
    );
}
