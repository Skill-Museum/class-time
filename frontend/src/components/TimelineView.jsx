import { useEffect, useRef } from "react";
import { toMinutes, formatTime, memberColor, isSlotLive, isSlotPast, getStatus, sharedFreeGaps } from "../utils/helpers";
import InternAvatar from "./InternAvatar";

const hhmm = (mins) => `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, "0")}`;

// Day timeline: one row per member, bars placed on a shared hour axis.
export default function TimelineView({ interns, schedules, selectedDay, isToday, now, onClickIntern }) {
    const scrollRef = useRef(null);
    const slotLists = interns.map((i) => schedules?.[i.id]?.[selectedDay] || []);
    const all = slotLists.flat();

    const startH = all.length ? Math.floor(Math.min(...all.map((s) => toMinutes(s.start))) / 60) : 0;
    const endH = all.length ? Math.ceil(Math.max(...all.map((s) => toMinutes(s.end))) / 60) : 0;
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const showNow = isToday && all.length > 0 && nowMins >= startH * 60 && nowMins <= endH * 60;

    // When the timeline scrolls sideways (mobile), open with the now-line in view
    useEffect(() => {
        const box = scrollRef.current;
        const line = box?.querySelector("[data-now-line]");
        if (!line || box.scrollWidth <= box.clientWidth) return;
        const x = line.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
        const nameCol = box.querySelector("[data-name-col]")?.offsetWidth ?? 0; // sticky column covers the left edge
        box.scrollLeft = x - nameCol - (box.clientWidth - nameCol) / 2;
    }, [selectedDay, showNow]);

    if (all.length === 0) {
        return (
            <p className="text-center text-sm text-slate-600 dark:text-slate-400 py-16">
                No classes on this day for the members shown.
            </p>
        );
    }

    const span = (endH - startH) * 60;
    const pct = (mins) => `${((mins - startH * 60) / span) * 100}%`;
    const width = (mins) => `${(mins / span) * 100}%`;
    const hours = Array.from({ length: endH - startH + 1 }, (_, i) => startH + i);
    const freeGaps = interns.length > 1 ? sharedFreeGaps(slotLists, startH * 60, endH * 60) : [];
    const gapText = (g) => `${formatTime(hhmm(g.start))} – ${formatTime(hhmm(g.end))}`;

    const freeBands = () =>
        freeGaps.map((g) => (
            <span
                key={g.start}
                title={`Everyone free ${gapText(g)}`}
                className="absolute inset-y-0 bg-emerald-500/10 dark:bg-emerald-400/10"
                style={{ left: pct(g.start), width: width(g.end - g.start) }}
            />
        ));

    return (
        <div className="space-y-2">
            <div ref={scrollRef} className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-paper dark:bg-white/3">
                <div className="min-w-[560px] sm:min-w-[640px]">
                    {/* Hour axis */}
                    <div className="flex border-b border-slate-200 dark:border-white/10" aria-hidden="true">
                        <div data-name-col className="w-28 sm:w-40 shrink-0 sticky left-0 z-20 bg-paper dark:bg-[#0b1324]" />
                        <div className="relative flex-1 h-9 ml-6 mr-6">
                            {freeBands()}
                            {hours.map((h) => (
                                <span
                                    key={h}
                                    className="absolute top-2 -translate-x-1/2 text-[10px] font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap"
                                    style={{ left: pct(h * 60) }}
                                >
                                    {formatTime(`${h}:00`).replace(":00", "")}
                                </span>
                            ))}
                            {showNow && (
                                <span
                                    className="absolute bottom-0.5 z-10 -translate-x-1/2 text-[10px] font-bold text-white bg-red-700 rounded px-1 tabular-nums whitespace-nowrap"
                                    style={{ left: pct(nowMins) }}
                                >
                                    {formatTime(hhmm(nowMins)).replace(/ (AM|PM)/, "")}
                                </span>
                            )}
                        </div>
                    </div>

                    <ul>
                        {interns.map((intern, idx) => {
                            const slots = slotLists[idx];
                            const st = isToday ? getStatus(slots, now) : null;
                            const busy = st?.state === "in-class";
                            return (
                                <li key={intern.id} className="flex items-center border-b last:border-b-0 border-slate-100 dark:border-white/5">
                                    <div className="w-28 sm:w-40 shrink-0 sticky left-0 z-20 bg-paper dark:bg-[#0b1324] px-2 sm:px-3 py-2.5 flex items-center gap-2">
                                        <span className="relative shrink-0">
                                            <InternAvatar intern={intern} size="sm" />
                                            {st && (
                                                <span
                                                    aria-hidden="true"
                                                    title={busy ? "In class now" : "Free now"}
                                                    className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-paper dark:border-[#0b1324] ${busy ? "bg-red-600" : "bg-emerald-600"}`}
                                                />
                                            )}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={(e) => onClickIntern(intern, e.currentTarget)}
                                            className="text-xs font-semibold text-left text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-300 truncate rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                                        >
                                            {intern.name}
                                            {st && <span className="sr-only">{busy ? " (in class now)" : " (free now)"}</span>}
                                        </button>
                                    </div>
                                    <div className="relative flex-1 h-11 ml-6 mr-6">
                                        {freeBands()}
                                        {hours.map((h) => (
                                            <span
                                                key={h}
                                                aria-hidden="true"
                                                className="absolute inset-y-0 border-l border-dashed border-slate-200 dark:border-white/5"
                                                style={{ left: pct(h * 60) }}
                                            />
                                        ))}
                                        {slots.length === 0 && (
                                            <span className="absolute inset-y-0 left-2 flex items-center text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                                                Free day
                                            </span>
                                        )}
                                        {slots.map((slot, i) => {
                                            const live = isToday && isSlotLive(slot.start, slot.end, now);
                                            const past = isToday && isSlotPast(slot, now);
                                            const label = `${formatTime(slot.start)} – ${formatTime(slot.end)}`;
                                            return (
                                                <div
                                                    key={i}
                                                    title={label}
                                                    className={`@container absolute top-2 bottom-2 rounded-lg px-2 flex items-center text-[10px] font-semibold overflow-hidden whitespace-nowrap tabular-nums
                                                        ${live ? "ring-2 ring-red-500 ring-offset-1 ring-offset-paper dark:ring-offset-[#0b1324]" : ""} ${past ? "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 line-through" : "text-white"}`}
                                                    style={{
                                                        left: pct(toMinutes(slot.start)),
                                                        // 2px gap so back-to-back classes read as separate bars
                                                        width: `calc(${width(toMinutes(slot.end) - toMinutes(slot.start))} - 2px)`,
                                                        backgroundColor: past ? undefined : live ? "#b91c1c" : memberColor(intern.id),
                                                    }}
                                                >
                                                    <span className="sr-only">{intern.name}: {label}</span>
                                                    {/* Full label when wide, short when narrow, none when tiny; title keeps the time */}
                                                    <span aria-hidden="true" className="hidden @[120px]:inline">{label}</span>
                                                    <span aria-hidden="true" className="hidden @[56px]:inline @[120px]:hidden">
                                                        {label.replace(/ (AM|PM)/g, "")}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                        {showNow && (
                                            <span
                                                aria-hidden="true"
                                                data-now-line={idx === 0 ? "" : undefined}
                                                className="absolute -inset-y-px w-0.5 bg-red-600 z-10"
                                                style={{ left: pct(nowMins) }}
                                            />
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {showNow && <p className="sr-only">Current time {formatTime(hhmm(nowMins))}</p>}
                </div>
            </div>

            {freeGaps.length > 0 && (
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-block w-3 h-3 rounded-sm bg-emerald-500/25 dark:bg-emerald-400/25" aria-hidden="true" />
                    Shaded = everyone free:
                    {freeGaps.map((g) => (
                        <span key={g.start} className="tabular-nums font-medium text-slate-900 dark:text-white">
                            {gapText(g)}
                        </span>
                    ))}
                </p>
            )}
        </div>
    );
}
