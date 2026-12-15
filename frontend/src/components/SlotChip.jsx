import { formatTime, duration } from "../utils/helpers";

// One class slot. Live = happening now, past = already ended today.
export default function SlotChip({ slot, color, isLive, isPast, showDuration = true, className = "" }) {
    const tone = isLive
        ? "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 font-bold"
        : isPast
          ? "bg-canvas/50 dark:bg-white/5 border-stone-200 dark:border-white/10 text-slate-600 dark:text-slate-400 font-medium border-dashed"
          : "bg-canvas/50 dark:bg-white/5 border-stone-200 dark:border-white/10 text-slate-900 dark:text-white font-medium";

    return (
        <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border whitespace-nowrap tabular-nums transition-colors ${tone} ${className}`}
        >
            {isLive ? (
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
            ) : (
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
            )}
            <span className={isPast ? "line-through" : ""}>
                {formatTime(slot.start)} – {formatTime(slot.end)}
            </span>
            {isLive ? (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-red-100 dark:bg-red-500/15 rounded-md">LIVE</span>
            ) : (
                showDuration && (
                    <span className="ml-auto text-slate-600 dark:text-slate-400 font-normal">
                        {duration(slot.start, slot.end)}
                    </span>
                )
            )}
        </div>
    );
}
