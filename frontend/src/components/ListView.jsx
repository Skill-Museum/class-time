import { memberColor, DAY_LABELS, isSlotLive, isSlotPast, deptStyle, totalDuration, getStatus, formatRange } from "../utils/helpers";
import InternAvatar from "./InternAvatar";
import SlotChip from "./SlotChip";
import StatusBadge from "./StatusBadge";
import { ChevronRight, PartyPopper } from "lucide-react";

const TH = "text-left px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap";

export default function ListView({ interns, schedules, selectedDay, isToday, now, showDept, onClickIntern }) {
    return (
        <>
        <MobileList
            interns={interns}
            schedules={schedules}
            selectedDay={selectedDay}
            isToday={isToday}
            now={now}
            showDept={showDept}
            onClickIntern={onClickIntern}
        />
        <div className="hidden sm:block overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-paper dark:bg-transparent transition-colors">
            <table className="w-full text-sm border-collapse">
                <caption className="sr-only">Class times on {DAY_LABELS[selectedDay]}</caption>
                <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-canvas/60 dark:bg-white/3 transition-colors">
                        <th scope="col" className={TH}>Member</th>
                        {showDept && <th scope="col" className={`${TH} hidden sm:table-cell`}>Department</th>}
                        <th scope="col" className={TH}>Class time — {DAY_LABELS[selectedDay]}</th>
                        <th scope="col" className={`${TH} text-center hidden md:table-cell`}>In class</th>
                        <th scope="col" className="w-10"><span className="sr-only">Open</span></th>
                    </tr>
                </thead>
                <tbody>
                    {interns.map((intern, idx) => {
                        const slots = schedules?.[intern.id]?.[selectedDay] || [];
                        const hasClass = slots.length > 0;
                        const dept = deptStyle(intern.department);
                        const badge = `inline-block px-2 py-0.5 rounded-full text-[10px] font-medium border ${dept.bg} ${dept.text} ${dept.border}`;

                        return (
                            <tr
                                key={intern.id}
                                onClick={(e) => onClickIntern(intern, e.currentTarget.querySelector("button"))}
                                className={[
                                    "border-b last:border-b-0 border-slate-100 dark:border-white/5 cursor-pointer transition-all duration-150",
                                    "hover:bg-canvas/70 dark:hover:bg-white/5 group has-[:focus-visible]:bg-brand-500/5",
                                    idx % 2 === 0 ? "bg-transparent" : "bg-canvas/30 dark:bg-white/[0.02]",
                                ].join(" ")}
                            >
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <InternAvatar intern={intern} size="sm" />
                                        <div>
                                            {/* Real button for keyboard users; row click is a mouse shortcut */}
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onClickIntern(intern, e.currentTarget);
                                                }}
                                                className="font-semibold text-left text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors whitespace-nowrap rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                            >
                                                {intern.name}
                                            </button>
                                            <div className="flex flex-wrap gap-1 mt-0.5">
                                                {showDept && <span className={`sm:hidden ${badge}`}>{intern.department}</span>}
                                                {isToday && <StatusBadge status={getStatus(slots, now)} hasSlots={hasClass} now={now} />}
                                            </div>
                                        </div>
                                    </div>
                                </td>

                                {showDept && (
                                    <td className="px-4 py-3 hidden sm:table-cell">
                                        <span className={badge}>{intern.department}</span>
                                    </td>
                                )}

                                <td className="px-4 py-3">
                                    {hasClass ? (
                                        <div className="flex flex-wrap gap-1.5">
                                            {slots.map((slot, i) => (
                                                <SlotChip
                                                    key={i}
                                                    slot={slot}
                                                    color={memberColor(intern.id)}
                                                    isLive={isToday && isSlotLive(slot.start, slot.end, now)}
                                                    isPast={isToday && isSlotPast(slot, now)}
                                                    showDuration={false}
                                                    className="px-2.5 py-1 rounded-lg"
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 text-xs font-medium">
                                            <PartyPopper size={14} className="text-amber-500" aria-hidden="true" />
                                            Free day
                                        </span>
                                    )}
                                </td>

                                <td className="px-4 py-3 text-center hidden md:table-cell">
                                    <span className="text-xs text-slate-600 dark:text-slate-400 font-medium tabular-nums">
                                        {totalDuration(slots) || "—"}
                                    </span>
                                </td>

                                <td className="px-3 py-3 text-center" aria-hidden="true">
                                    <ChevronRight
                                        size={16}
                                        className="text-slate-400 dark:text-slate-600 group-hover:text-brand-600 dark:group-hover:text-brand-400 group-hover:translate-x-0.5 transition-all mx-auto"
                                    />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
        </>
    );
}

// Phones: one tappable row per member — status line and inline times instead of a table
function MobileList({ interns, schedules, selectedDay, isToday, now, showDept, onClickIntern }) {
    return (
        <ul className="sm:hidden divide-y divide-slate-200 dark:divide-white/10 rounded-2xl border border-slate-200 dark:border-white/10 bg-paper dark:bg-white/3 overflow-hidden">
            {interns.map((intern) => {
                const slots = schedules?.[intern.id]?.[selectedDay] || [];
                const total = totalDuration(slots);
                return (
                    <li key={intern.id}>
                        <button
                            type="button"
                            onClick={(e) => onClickIntern(intern, e.currentTarget)}
                            className="w-full flex items-start gap-3 px-4 py-3 text-left active:bg-canvas/70 dark:active:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
                        >
                            <InternAvatar intern={intern} size="sm" />
                            <span className="flex-1 min-w-0 space-y-1">
                                <span className="flex items-baseline justify-between gap-2">
                                    <span className="font-semibold text-slate-900 dark:text-white truncate">
                                        {intern.name}
                                    </span>
                                    {total && (
                                        <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400 tabular-nums">{total}</span>
                                    )}
                                </span>
                                {showDept && (
                                    <span className="block text-xs text-slate-600 dark:text-slate-400">{intern.department}</span>
                                )}
                                {isToday && (
                                    <span className="block">
                                        <StatusBadge plain status={getStatus(slots, now)} hasSlots={slots.length > 0} now={now} />
                                    </span>
                                )}
                                {slots.length > 0 ? (
                                    <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] tabular-nums">
                                        {slots.map((slot, i) => {
                                            const live = isToday && isSlotLive(slot.start, slot.end, now);
                                            const past = isToday && isSlotPast(slot, now);
                                            return (
                                                <span
                                                    key={i}
                                                    className={
                                                        live
                                                            ? "font-semibold text-red-700 dark:text-red-400"
                                                            : past
                                                              ? "line-through text-slate-600 dark:text-slate-400"
                                                              : "text-slate-900 dark:text-slate-200"
                                                    }
                                                >
                                                    {formatRange(slot.start, slot.end)}
                                                    {live && <span className="sr-only"> (live now)</span>}
                                                </span>
                                            );
                                        })}
                                    </span>
                                ) : (
                                    !isToday && (
                                        <span className="block text-xs font-semibold text-amber-700 dark:text-amber-400">Free all day</span>
                                    )
                                )}
                            </span>
                            <ChevronRight size={16} aria-hidden="true" className="self-center shrink-0 text-slate-400 dark:text-slate-500" />
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
