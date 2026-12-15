import { memberColor, DAY_LABELS, isSlotLive, isSlotPast, deptStyle, totalDuration, getStatus } from "../utils/helpers";
import InternAvatar from "./InternAvatar";
import SlotChip from "./SlotChip";
import StatusBadge from "./StatusBadge";
import { ChevronRight, PartyPopper } from "lucide-react";

const TH = "text-left px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap";

export default function ListView({ interns, schedules, selectedDay, isToday, now, showDept, onClickIntern }) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-paper dark:bg-transparent transition-colors">
            <table className="block sm:table w-full text-sm border-collapse">
                <caption className="sr-only">Class times on {DAY_LABELS[selectedDay]}</caption>
                <thead className="hidden sm:table-header-group">
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-canvas/60 dark:bg-white/3 transition-colors">
                        <th scope="col" className={TH}>Member</th>
                        {showDept && <th scope="col" className={`${TH} hidden sm:table-cell`}>Department</th>}
                        <th scope="col" className={TH}>Class time — {DAY_LABELS[selectedDay]}</th>
                        <th scope="col" className={`${TH} text-center hidden md:table-cell`}>In class</th>
                        <th scope="col" className="w-10"><span className="sr-only">Open</span></th>
                    </tr>
                </thead>
                <tbody className="block sm:table-row-group">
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
                                    "flex flex-col gap-2 py-3 sm:table-row sm:py-0 border-b last:border-b-0 border-slate-100 dark:border-white/5 cursor-pointer transition-all duration-150",
                                    "hover:bg-canvas/70 dark:hover:bg-white/5 group has-[:focus-visible]:bg-brand-500/5",
                                    idx % 2 === 0 ? "bg-transparent" : "bg-canvas/30 dark:bg-white/[0.02]",
                                ].join(" ")}
                            >
                                <td className="block sm:table-cell px-4 sm:py-3">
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

                                <td className="block sm:table-cell pl-15 pr-4 sm:px-4 sm:py-3">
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

                                <td className="hidden sm:table-cell px-3 py-3 text-center" aria-hidden="true">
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
    );
}
